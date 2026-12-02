import crypto from 'node:crypto';
import type { Db } from './db';

export type Template = { id: string; kode: string; nama: string; deskripsi: string | null; gambar_url: string | null; harga: number };
export type StatusPesanan = 'menunggu_bayar' | 'menunggu_verifikasi' | 'lunas' | 'batal';
export type Pesanan = {
  id: string; kode: string; status: StatusPesanan; harga: number;
  projectId: string; templateKode: string | null; templateNama: string | null;
  buktiFileId: string | null;
};

export async function daftarTemplate(db: Db): Promise<Template[]> {
  return db.query<Template>(
    `select id::text, kode, nama, deskripsi, gambar_url, harga from templates where aktif order by harga, id`,
  );
}

/* Kode bayar pendek yang mudah dibaca/diketik: NI-7F3K2 */
function kodeBayar(): string {
  const abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.randomBytes(5);
  return 'NI-' + Array.from(b, (x) => abjad[x % abjad.length]).join('');
}

export type HasilPesan = { ok: true; pesanan: Pesanan } | { ok: false; alasan: string };

/* Pesan satu template: buat project (masih kosong) + anggota pemilik + order menunggu bayar. */
export async function buatPesanan(db: Db, input: { tgId: number; nama: string; kodeTemplate: string }): Promise<HasilPesan> {
  const [t] = await db.query<{ id: string; kode: string; nama: string; harga: number }>(
    `select id::text, kode, nama, harga from templates where kode = $1 and aktif`, [input.kodeTemplate],
  );
  if (!t) return { ok: false, alasan: 'template tidak ditemukan' };

  const [p] = await db.query<{ id: string }>(
    `insert into projects (owner_tg_id, draft_config, template_id) values ($1, '{}'::jsonb, $2) returning id::text`,
    [input.tgId, t.id],
  );
  await db.query(
    `insert into members (project_id, tg_id, nama, peran) values ($1, $2, $3, 'pemilik')`,
    [p.id, input.tgId, (input.nama || '').slice(0, 80)],
  );

  // Kode unik; ulangi kalau kebetulan bentrok.
  let kode = kodeBayar();
  for (let i = 0; i < 5; i++) {
    const ada = await db.query(`select 1 from orders where kode = $1`, [kode]);
    if (ada.length === 0) break;
    kode = kodeBayar();
  }

  const [o] = await db.query<Pesanan>(
    `insert into orders (project_id, template_id, kode, harga)
     values ($1, $2, $3, $4)
     returning id::text, kode, status, harga, project_id::text as "projectId", null::text as "templateKode", null::text as "templateNama", bukti_file_id as "buktiFileId"`,
    [p.id, t.id, kode, t.harga],
  );
  await db.query(
    `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id) values ($1::bigint, $2::bigint, 'pesanan.buat', 'orders', $3)`,
    [p.id, input.tgId, o.id],
  );
  return { ok: true, pesanan: { ...o, templateKode: t.kode, templateNama: t.nama } };
}

const KOLOM = `o.id::text, o.kode, o.status, o.harga, o.project_id::text as "projectId",
               t.kode as "templateKode", t.nama as "templateNama", o.bukti_file_id as "buktiFileId"`;

export async function pesananAktif(db: Db, tgId: number): Promise<Pesanan | null> {
  const r = await db.query<Pesanan>(
    `select ${KOLOM} from orders o
       join members m on m.project_id = o.project_id and m.peran = 'pemilik'
       left join templates t on t.id = o.template_id
      where m.tg_id = $1 and o.status <> 'batal'
      order by o.dibuat_pada desc limit 1`,
    [tgId],
  );
  return r[0] || null;
}

export async function cariPesanan(db: Db, kode: string): Promise<Pesanan | null> {
  const r = await db.query<Pesanan>(
    `select ${KOLOM} from orders o left join templates t on t.id = o.template_id where upper(o.kode) = upper($1)`,
    [kode],
  );
  return r[0] || null;
}

export async function pesananMenunggu(db: Db): Promise<Pesanan[]> {
  return db.query<Pesanan>(
    `select ${KOLOM} from orders o left join templates t on t.id = o.template_id
      where o.status in ('menunggu_verifikasi','menunggu_bayar') order by o.dibuat_pada`,
  );
}

export async function simpanBukti(db: Db, kode: string, fileId: string): Promise<{ ok: boolean; alasan?: string }> {
  const o = await cariPesanan(db, kode);
  if (!o) return { ok: false, alasan: 'pesanan tidak ditemukan' };
  if (o.status === 'lunas') return { ok: false, alasan: 'pesanan sudah lunas' };
  await db.query(
    `update orders set bukti_file_id = $2, status = 'menunggu_verifikasi' where kode = $1`,
    [o.kode, fileId],
  );
  return { ok: true };
}

/* Verifikasi manual oleh admin: tandai lunas dan catat siapa yang memverifikasi. */
export async function tandaiLunas(db: Db, kode: string, adminTgId: number): Promise<{ ok: boolean; alasan?: string }> {
  const o = await cariPesanan(db, kode);
  if (!o) return { ok: false, alasan: 'pesanan tidak ditemukan' };
  if (o.status === 'lunas') return { ok: false, alasan: 'sudah lunas' };
  await db.query(
    `update orders set status = 'lunas', dibayar_pada = now(), diverifikasi_oleh = $2 where kode = $1`,
    [o.kode, adminTgId],
  );
  await db.query(
    `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id) values ($1::bigint, $2::bigint, 'pesanan.lunas', 'orders', $3)`,
    [o.projectId, adminTgId, o.id],
  );
  return { ok: true };
}

export async function tandaiBatal(db: Db, kode: string, adminTgId: number, catatan?: string): Promise<{ ok: boolean; alasan?: string }> {
  const o = await cariPesanan(db, kode);
  if (!o) return { ok: false, alasan: 'pesanan tidak ditemukan' };
  await db.query(`update orders set status = 'batal', catatan = $2, diverifikasi_oleh = $3 where kode = $1`,
    [o.kode, catatan || null, adminTgId]);
  return { ok: true };
}

/* Undangan hanya boleh tampil kalau pesanan lunas. Project tanpa order (buatan admin) dianggap aktif. */
export async function sudahLunas(db: Db, projectId: number | string): Promise<boolean> {
  const [r] = await db.query<{ jumlah: string; lunas: string }>(
    `select count(*)::text as jumlah,
            count(*) filter (where status = 'lunas')::text as lunas
       from orders where project_id = $1`,
    [projectId],
  );
  return Number(r.jumlah) === 0 || Number(r.lunas) > 0;
}
