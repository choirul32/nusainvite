import type { Db } from './db.ts';

/* Daftar pesanan untuk dashboard: satu tempat admin melihat pesanan masuk dari bot
   dan memutuskan lunas/batal tanpa membuka Telegram. */

export type BarisPesanan = {
  id: string;
  kode: string;
  nama: string;
  tgId: number | null;
  harga: number;
  status: string;
  templateNama: string | null;
  templateKode: string | null;
  projectId: number | null;
  bukti: boolean;
  dibuatPada: string;
  catatan: string | null;
  terbit: boolean;
};

const STATUS_BAYAR = ['menunggu_verifikasi', 'menunggu_bayar', 'lunas', 'batal'];

export async function daftarPesanan(
  db: Db,
  opsi: { status?: string; batas?: number } = {},
): Promise<BarisPesanan[]> {
  const batas = Math.min(Math.max(opsi.batas ?? 50, 1), 200);
  const status = STATUS_BAYAR.includes(String(opsi.status)) ? String(opsi.status) : null;
  const rows = await db.query<{
    id: string; kode: string; nama: string | null; tg_id: string | null; harga: number | string;
    status: string; template_nama: string | null; template_kode: string | null;
    project_id: string | null; bukti: string | null; dibuat_pada: string; catatan: string | null;
    terbit: boolean;
  }>(
    `select o.id::text, o.kode, o.nama, o.tg_id::text, o.harga, o.status,
            t.nama as template_nama, t.kode as template_kode,
            o.project_id::text, o.bukti_file_id as bukti, o.dibuat_pada::text, o.catatan,
            p.published_at is not null as terbit
       from orders o left join templates t on t.id = o.template_id
       left join projects p on p.id = o.project_id
      where ($1::text is null or o.status = $1)
      order by (o.status = 'menunggu_verifikasi') desc, (o.status = 'menunggu_bayar') desc,
               o.dibuat_pada desc
      limit $2`,
    [status, batas],
  );
  return rows.map((r) => ({
    id: r.id,
    kode: r.kode,
    nama: r.nama || '',
    tgId: r.tg_id == null ? null : Number(r.tg_id),
    harga: Number(r.harga),
    status: r.status,
    templateNama: r.template_nama,
    templateKode: r.template_kode,
    projectId: r.project_id == null ? null : Number(r.project_id),
    bukti: Boolean(r.bukti),
    dibuatPada: r.dibuat_pada,
    catatan: r.catatan,
    terbit: Boolean(r.terbit),
  }));
}

export async function ringkasPesanan(db: Db): Promise<{ menungguVerifikasi: number; menungguBayar: number; lunas: number }> {
  const [r] = await db.query<{ v: string; b: string; l: string }>(
    `select count(*) filter (where status = 'menunggu_verifikasi')::text as v,
            count(*) filter (where status = 'menunggu_bayar')::text as b,
            count(*) filter (where status = 'lunas')::text as l
       from orders`,
  );
  return { menungguVerifikasi: Number(r?.v || 0), menungguBayar: Number(r?.b || 0), lunas: Number(r?.l || 0) };
}
