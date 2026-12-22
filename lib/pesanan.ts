import crypto from 'node:crypto';
import type { Db } from './db';
import { pastikanSlug } from './slug.ts';

export type Template = {
  id: string; kode: string; nama: string; deskripsi: string | null; gambar_url: string | null; harga: number;
  demo_url: string | null; poin: string | null;
};
export type StatusPesanan = 'menunggu_bayar' | 'menunggu_verifikasi' | 'lunas' | 'batal';
export type Pesanan = {
  id: string; kode: string; status: StatusPesanan; harga: number;
  tgId: string | null; projectId: string | null; templateKode: string | null; templateNama: string | null;
  buktiFileId: string | null;
};

export async function daftarTemplate(db: Db): Promise<Template[]> {
  return db.query<Template>(
    `select id::text, kode, nama, deskripsi, gambar_url, harga, demo_url, poin from templates where aktif order by harga, templates.id`,
  );
}

export async function cariTemplate(db: Db, kode: string): Promise<Template | null> {
  const [t] = await db.query<Template>(
    `select id::text, kode, nama, deskripsi, gambar_url, harga, demo_url, poin from templates where kode = $1 and aktif`,
    [kode.toLowerCase()],
  );
  return t || null;
}

/* Kode bayar pendek yang mudah dibaca/diketik: NI-7F3K2 */
function kodeBayar(): string {
  const abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = crypto.randomBytes(5);
  return 'NI-' + Array.from(b, (x) => abjad[x % abjad.length]).join('');
}

export type HasilPesan = { ok: true; pesanan: Pesanan } | { ok: false; alasan: string };

/* Acara dianggap selesai 1 hari setelah sesi terakhirnya dimulai (sama dengan "acara aktif" admin).
   Acara tanpa sesi = masih disiapkan, jadi belum selesai. Pesanan lunas tanpa acara juga dihitung berjalan. */
export async function punyaAcaraBerjalan(db: Db, tgId: number): Promise<boolean> {
  const [r] = await db.query<{ ada: number }>(
    `select 1 as ada from members m
      where m.tg_id = $1 and m.peran in ('klien','pemilik')
        and coalesce((select max(s.mulai) from event_sessions s where s.project_id = m.project_id) < now() - interval '1 day', false) = false
     union all
     select 1 from orders where tg_id = $1 and status = 'lunas' and project_id is null
     limit 1`,
    [tgId],
  );
  return Boolean(r);
}

/* Pesan satu template: hanya membuat order menunggu bayar. Project + anggota klien
   baru dibuat saat admin menandai lunas (lihat tandaiLunas). */
export async function buatPesanan(db: Db, input: { tgId: number; nama: string; kodeTemplate: string }): Promise<HasilPesan> {
  const [t] = await db.query<{ id: string; kode: string; nama: string; harga: number }>(
    `select id::text, kode, nama, harga from templates where kode = $1 and aktif`, [input.kodeTemplate],
  );
  if (!t) return { ok: false, alasan: 'template tidak ditemukan' };

  const [menunggu] = await db.query<{ kode: string }>(
    `select kode from orders where tg_id = $1 and status in ('menunggu_bayar','menunggu_verifikasi') limit 1`, [input.tgId],
  );
  if (menunggu) return { ok: false, alasan: `kamu sudah punya pesanan aktif (${menunggu.kode}). Cek /status` };
  if (await punyaAcaraBerjalan(db, input.tgId)) {
    return { ok: false, alasan: 'kamu sudah punya acara yang belum selesai. Pesan lagi bisa setelah acara itu berlangsung' };
  }

  // Kode unik; ulangi kalau kebetulan bentrok.
  let kode = kodeBayar();
  for (let i = 0; i < 5; i++) {
    const ada = await db.query(`select 1 from orders where kode = $1`, [kode]);
    if (ada.length === 0) break;
    kode = kodeBayar();
  }

  const [o] = await db.query<Pesanan>(
    `insert into orders (tg_id, nama, template_id, kode, harga)
     values ($1, $2, $3, $4, $5)
     returning id::text, kode, status, harga, tg_id::text as "tgId", project_id::text as "projectId", null::text as "templateKode", null::text as "templateNama", bukti_file_id as "buktiFileId"`,
    [input.tgId, (input.nama || '').slice(0, 80), t.id, kode, t.harga],
  );
  await db.query(
    `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id) values (null, $1::bigint, 'pesanan.buat', 'orders', $2)`,
    [input.tgId, o.id],
  );
  return { ok: true, pesanan: { ...o, templateKode: t.kode, templateNama: t.nama } };
}

const KOLOM = `o.id::text, o.kode, o.status, o.harga, o.tg_id::text as "tgId", o.project_id::text as "projectId",
               t.kode as "templateKode", t.nama as "templateNama", o.bukti_file_id as "buktiFileId"`;

export async function pesananAktif(db: Db, tgId: number): Promise<Pesanan | null> {
  const r = await db.query<Pesanan>(
    `select ${KOLOM} from orders o
       left join templates t on t.id = o.template_id
      where o.tg_id = $1 and o.status <> 'batal'
      order by o.dibuat_pada desc, o.id desc limit 1`,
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

/* Pastikan order punya project + anggota klien. Order lama (dari /pesan versi lama) yang
   sudah punya project dipakai ulang; order baru mendapat project kosong. Idempoten. */
async function pastikanProyek(db: Db, orderId: string): Promise<{ projectId: string; klienTgId: number } | null> {
  const [o] = await db.query<{ tg_id: string | null; nama: string; template_id: string | null; template_kode: string | null; project_id: string | null }>(
    `select o.tg_id::text, o.nama, o.template_id::text, t.kode as template_kode, o.project_id::text
       from orders o left join templates t on t.id = o.template_id where o.id = $1`, [orderId],
  );
  if (!o || !o.tg_id) return null;
  /* Template yang dipilih klien di bot wajib ikut ke proyek. Tanpa ini semua pesanan
     dari bot jatuh ke template bawaan (boarding-pass) dan pilihan klien hilang. */
  const kodeTemplate = o.template_kode || 'boarding-pass';
  let projectId = o.project_id;
  if (!projectId) {
    const [p] = await db.query<{ id: string }>(
      `insert into projects (owner_tg_id, draft_config, template_id, template_kode)
       values ($1, $2::text::jsonb, $3, $4) returning id::text`,
      [o.tg_id, JSON.stringify({ tema: kodeTemplate }), o.template_id, kodeTemplate],
    );
    projectId = p.id;
    await db.query(`update orders set project_id = $2 where id = $1`, [orderId, projectId]);
  }
  await db.query(
    `insert into members (project_id, tg_id, nama, peran) values ($1, $2, $3, 'klien')
     on conflict (project_id, tg_id) do update set peran = 'klien'`,
    [projectId, o.tg_id, o.nama || ''],
  );
  /* Proyek yang lahir dari pesanan lunas juga butuh slug: tanpa itu undangan tidak
     punya alamat publik dan tautan tamu terpaksa memakai rute lama /u/<token>. */
  await pastikanSlug(db, Number(projectId));
  return { projectId, klienTgId: Number(o.tg_id) };
}

export type HasilLunas =
  | { ok: true; projectId: number; klienTgId: number }
  | { ok: false; alasan: string };

/* Verifikasi manual oleh admin: klaim atomik status lunas, lalu siapkan project + anggota klien. */
export async function tandaiLunas(db: Db, kode: string, adminTgId: number): Promise<HasilLunas> {
  const [klaim] = await db.query<{ id: string }>(
    `update orders set status = 'lunas', dibayar_pada = now(), diverifikasi_oleh = $2
      where upper(kode) = upper($1) and status <> 'lunas' returning id::text`,
    [kode, adminTgId],
  );
  let orderId: string;
  if (klaim) {
    orderId = klaim.id;
  } else {
    const o = await cariPesanan(db, kode);
    if (!o) return { ok: false, alasan: 'pesanan tidak ditemukan' };
    if (o.projectId) return { ok: false, alasan: 'sudah lunas' };
    orderId = o.id; // lunas tetapi project belum ada: lengkapi
  }
  const hasil = await pastikanProyek(db, orderId);
  if (!hasil) return { ok: false, alasan: 'pesanan tidak punya pemesan' };
  await db.query(
    `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id) values ($1::bigint, $2::bigint, 'pesanan.lunas', 'orders', $3)`,
    [hasil.projectId, adminTgId, orderId],
  );
  return { ok: true, projectId: Number(hasil.projectId), klienTgId: hasil.klienTgId };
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

/* Admin menolak bukti (bukan membatalkan): pesanan kembali menunggu bayar supaya
   pemesan bisa kirim ulang bukti. Alasan disimpan di catatan. */
export async function tolakBukti(db: Db, kode: string, adminTgId: number, alasan: string): Promise<{ ok: boolean; alasan?: string; tgId?: number }> {
  const [o] = await db.query<{ kode: string; tg_id: string | null }>(
    `update orders set status = 'menunggu_bayar', bukti_file_id = null, catatan = $2, diverifikasi_oleh = $3
      where upper(kode) = upper($1) and status in ('menunggu_bayar','menunggu_verifikasi')
     returning kode, tg_id::text`,
    [kode, alasan, adminTgId],
  );
  if (!o) return { ok: false, alasan: 'pesanan tidak ditemukan atau sudah lunas/batal' };
  return { ok: true, tgId: o.tg_id ? Number(o.tg_id) : undefined };
}

/* Pemesan membatalkan sendiri, hanya selama bukti belum dikirim. */
export async function batalOlehPemesan(db: Db, tgId: number, catatan = 'dibatalkan pemesan'): Promise<string | null> {
  const [o] = await db.query<{ kode: string }>(
    `update orders set status = 'batal', catatan = $2
      where tg_id = $1 and status = 'menunggu_bayar' returning kode`,
    [tgId, catatan],
  );
  return o?.kode ?? null;
}
