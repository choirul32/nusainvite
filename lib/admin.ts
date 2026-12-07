import { bacaJson, type Db } from './db.ts';

/* Admin utama Nusainvite, dari env ADMIN_TG_ID. */
export function adminTgId(): number | null {
  const n = Number(process.env.ADMIN_TG_ID);
  return Number.isInteger(n) && n > 0 ? n : null;
}

/* Semua penerima notifikasi: admin utama (env) + akun dashboard yang punya tg_id.
   Dipakai bot supaya admin kedua tidak perlu mengubah env. */
export async function tgAdmin(db: Db): Promise<number[]> {
  const ids: number[] = [];
  const utama = adminTgId();
  if (utama !== null) ids.push(utama);
  const rows = await db.query<{ tg_id: string }>(
    `select tg_id::text from admin_users where tg_id is not null and aktif`,
  ).catch(() => []);
  for (const r of rows) {
    const n = Number(r.tg_id);
    if (Number.isInteger(n) && n > 0 && !ids.includes(n)) ids.push(n);
  }
  return ids;
}

export function apakahAdmin(tgId: number): boolean {
  const a = adminTgId();
  return a !== null && tgId === a;
}

export type AcaraAdmin = {
  projectId: number;
  kodePesanan: string | null;
  statusBayar: string | null;
  nama1: string;
  nama2: string;
  terbit: boolean;
  disetujui: boolean;
  pratinjauDikirim: boolean;
  sesiPertama: string | null;
  klienTgId: number;
};

export type PesananBelumLunas = {
  kode: string; nama: string; tgId: number | null; harga: number; status: string; dibuatPada: string;
};

const iso = (v: unknown): string | null => (v == null ? null : v instanceof Date ? v.toISOString() : String(v));

/* Semua acara untuk admin: pesanan terbaru per acara, nama mempelai, status terbit/setuju, sesi pertama. */
export async function daftarAcaraAdmin(db: Db): Promise<AcaraAdmin[]> {
  const rows = await db.query<{
    id: number | string; owner_tg_id: number | string; draft_config: unknown; published_config: unknown;
    published_at: unknown; setuju_hash: string | null; pratinjau_dikirim_pada: unknown; kode: string | null; status: string | null; sesi_pertama: unknown;
  }>(
    `select p.id, p.owner_tg_id, p.draft_config, p.published_config, p.published_at, p.setuju_hash, p.pratinjau_dikirim_pada,
            o.kode, o.status,
            (select min(s.mulai) from event_sessions s where s.project_id = p.id) as sesi_pertama
       from projects p
       left join lateral (
         select kode, status from orders where project_id = p.id order by dibuat_pada desc, id desc limit 1
       ) o on true
      order by sesi_pertama asc nulls last, p.id desc`,
  );
  return rows.map((r) => {
    const draft = bacaJson<{ nama1?: string; nama2?: string }>(r.draft_config) ?? {};
    const terbitCfg = bacaJson<{ nama1?: string; nama2?: string }>(r.published_config) ?? {};
    return {
      projectId: Number(r.id),
      kodePesanan: r.kode ?? null,
      statusBayar: r.status ?? null,
      nama1: draft.nama1 || terbitCfg.nama1 || '',
      nama2: draft.nama2 || terbitCfg.nama2 || '',
      terbit: r.published_at != null || r.published_config != null,
      disetujui: r.setuju_hash != null,
      pratinjauDikirim: r.pratinjau_dikirim_pada != null,
      sesiPertama: iso(r.sesi_pertama),
      klienTgId: Number(r.owner_tg_id),
    };
  });
}

/* Pesanan yang belum punya acara dan belum lunas (menunggu dibayar / diverifikasi). */
export async function pesananBelumLunas(db: Db): Promise<PesananBelumLunas[]> {
  const rows = await db.query<{
    kode: string; nama: string; tg_id: number | string | null; harga: number | string; status: string; dibuat_pada: unknown;
  }>(
    `select kode, nama, tg_id, harga, status, dibuat_pada from orders
      where project_id is null and status in ('menunggu_bayar','menunggu_verifikasi')
      order by dibuat_pada desc, id desc`,
  );
  return rows.map((r) => ({
    kode: r.kode, nama: r.nama, tgId: r.tg_id == null ? null : Number(r.tg_id),
    harga: Number(r.harga), status: r.status, dibuatPada: iso(r.dibuat_pada) ?? '',
  }));
}
