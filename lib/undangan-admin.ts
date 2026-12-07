import { randomBytes } from 'node:crypto';
import type { Db } from './db.ts';

/* Pembuatan undangan dari dashboard admin: project kosong + order menunggu bayar.
   Path publik hanya tersedia setelah order lunas dan undangan diterbitkan. */

export const HARGA = 49000;

/* Kata yang sudah dipakai route lain. Slug yang bentrok harus diberi akhiran acak
   supaya tidak menutupi halaman aplikasi. */
const TERPAKAI = new Set([
  'app', 'api', 'masuk', 'dasbor', 'p', 'u', 'c', 'status', 'privasi', 'syarat',
  'og', 'ikon', 'template', 'admin', 'www', 'preview', 'pratinjau', 'petugas', 'tamu',
  '_next', 'favicon.ico', 'robots.txt', 'sitemap.xml',
]);

function bersihkan(s: string): string {
  return String(s || '')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function slugDari(
  nama1: string,
  nama2: string,
  acak: () => string = () => randomBytes(2).toString('hex'),
): string {
  const dasar = `${bersihkan(nama1)}-${bersihkan(nama2)}`.replace(/^-|-$/g, '');
  let calon = dasar.slice(0, 40) || 'undangan';
  if (calon.length < 3) calon = `undangan-${acak()}`;
  if (TERPAKAI.has(calon)) calon = `${calon}-${acak()}`;
  return calon;
}

/* Kode bayar pendek yang mudah dibaca lewat chat/telepon: NI-7F3K2. */
export function kodePesananBaru(acak: () => Buffer = () => randomBytes(5)): string {
  const abjad = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return 'NI-' + Array.from(acak(), (x) => abjad[x % abjad.length]).join('').slice(0, 5);
}

export type UndanganAdmin = {
  projectId: number;
  slug: string | null;
  templateKode: string;
  nama1: string;
  nama2: string;
  klienNama: string;
  orderKode: string | null;
  orderStatus: string | null;
  orderHarga: number | null;
  publishedAt: string | null;
  expiresAt: string | null;
  diarsipPada: string | null;
  disetujui: boolean;
  sesiPertama: string | null;
};

type Baris = {
  id: string; slug: string | null; template_kode: string; draft_config: unknown; published_config: unknown;
  published_at: string | null; expires_at: string | null; diarsip_pada: string | null; setuju_hash: string | null;
  kode: string | null; status: string | null; harga: number | null; nama_klien: string | null;
  sesi_pertama: string | null;
};

function barisKeUndangan(r: Baris): UndanganAdmin {
  const baca = (v: unknown): Record<string, unknown> => {
    if (!v) return {};
    if (typeof v === 'string') {
      try { return JSON.parse(v) as Record<string, unknown>; } catch { return {}; }
    }
    return typeof v === 'object' ? (v as Record<string, unknown>) : {};
  };
  const draft = baca(r.draft_config);
  const terbit = baca(r.published_config);
  return {
    projectId: Number(r.id),
    slug: r.slug,
    templateKode: r.template_kode,
    nama1: String(draft.nama1 || terbit.nama1 || ''),
    nama2: String(draft.nama2 || terbit.nama2 || ''),
    klienNama: r.nama_klien || '',
    orderKode: r.kode,
    orderStatus: r.status,
    orderHarga: r.harga == null ? null : Number(r.harga),
    publishedAt: r.published_at,
    expiresAt: r.expires_at,
    diarsipPada: r.diarsip_pada,
    disetujui: r.setuju_hash != null,
    sesiPertama: r.sesi_pertama,
  };
}

const KOLOM = `
  p.id::text, p.slug, p.template_kode, p.draft_config, p.published_config,
  p.published_at::text, p.expires_at::text, p.diarsip_pada::text, p.setuju_hash,
  o.kode, o.status, o.harga, o.nama as nama_klien,
  (select min(s.mulai)::text from event_sessions s where s.project_id = p.id) as sesi_pertama`;

export async function daftarUndanganAdmin(db: Db): Promise<UndanganAdmin[]> {
  const rows = await db.query<Baris>(
    `select ${KOLOM} from projects p
       left join lateral (
         select kode, status, harga, nama from orders
          where project_id = p.id order by dibuat_pada desc, id desc limit 1
       ) o on true
      order by coalesce(p.published_at, p.diarsip_pada) desc nulls last, p.id desc`,
  );
  return rows.map(barisKeUndangan);
}

export async function ambilUndanganAdmin(db: Db, projectId: number): Promise<UndanganAdmin | null> {
  const rows = await db.query<Baris>(
    `select ${KOLOM} from projects p
       left join lateral (
         select kode, status, harga, nama from orders
          where project_id = p.id order by dibuat_pada desc, id desc limit 1
       ) o on true
      where p.id = $1`,
    [projectId],
  );
  return rows[0] ? barisKeUndangan(rows[0]) : null;
}

export type HasilBuat =
  | { ok: true; projectId: number; slug: string; kode: string }
  | { ok: false; alasan: string };

export async function buatUndangan(
  db: Db,
  input: { nama1: string; nama2: string; klienNama: string; klienWa?: string; templateKode?: string },
): Promise<HasilBuat> {
  const nama1 = String(input.nama1 || '').trim().slice(0, 60);
  const nama2 = String(input.nama2 || '').trim().slice(0, 60);
  const klien = String(input.klienNama || '').trim().slice(0, 80);
  if (!nama1 || !nama2) return { ok: false, alasan: 'Nama kedua mempelai wajib diisi' };
  if (!klien) return { ok: false, alasan: 'Nama klien wajib diisi' };

  const kodeTemplate = String(input.templateKode || 'boarding-pass');
  const [t] = await db.query<{ kode: string }>(
    `select kode from templates where kode = $1 and aktif`,
    [kodeTemplate],
  );
  if (!t) return { ok: false, alasan: 'Template tidak dikenal' };

  const dasarSlug = slugDari(nama1, nama2);
  let slug = dasarSlug;
  for (let i = 0; i < 8; i++) {
    const ada = await db.query(`select 1 from projects where slug = $1`, [slug]);
    if (ada.length === 0) break;
    slug = `${dasarSlug.slice(0, 36)}-${randomBytes(2).toString('hex')}`;
  }

  const draft = { nama1, nama2, tema: kodeTemplate, tagline: 'The Wedding of' };
  const [p] = await db.query<{ id: string }>(
    `insert into projects (owner_tg_id, draft_config, slug, template_kode)
     values (0, $1::text::jsonb, $2, $3) returning id::text`,
    [JSON.stringify(draft), slug, kodeTemplate],
  );

  let kode = kodePesananBaru();
  for (let i = 0; i < 6; i++) {
    const ada = await db.query(`select 1 from orders where kode = $1`, [kode]);
    if (ada.length === 0) break;
    kode = kodePesananBaru();
  }
  await db.query(
    `insert into orders (project_id, kode, harga, status, nama) values ($1::bigint, $2, $3, 'menunggu_bayar', $4)`,
    [p.id, kode, HARGA, klien],
  );
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail)
     values ($1::bigint, 'undangan.buat', 'projects', $1::text, $2::text::jsonb)`,
    [p.id, JSON.stringify({ slug, template: kodeTemplate, klien_wa: String(input.klienWa || '').slice(0, 30) })],
  );

  return { ok: true, projectId: Number(p.id), slug, kode };
}

/* Tandai order lunas. Sengaja tidak memakai lib/pesanan.tandaiLunas karena acara
   sudah ada (dibuat dari dashboard); tidak perlu membuat project baru atau anggota klien. */
export async function tandaiLunasUndangan(
  db: Db,
  projectId: number,
  adminId: string,
): Promise<{ ok: true; kode: string } | { ok: false; alasan: string }> {
  const [o] = await db.query<{ id: string; kode: string }>(
    `select id::text, kode from orders where project_id = $1 order by dibuat_pada desc, id desc limit 1`,
    [projectId],
  );
  if (!o) return { ok: false, alasan: 'Perintah ini belum punya order' };
  await db.query(
    `update orders set status = 'lunas', dibayar_pada = coalesce(dibayar_pada, now()) where id = $1`,
    [o.id],
  );
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail)
     values ($1::bigint, 'pesanan.lunas', 'orders', $2, $3::text::jsonb)`,
    [projectId, o.id, JSON.stringify({ oleh: adminId })],
  );
  return { ok: true, kode: o.kode };
}

export type RingkasDasbor = {
  totalUndangan: number;
  terbit: number;
  arsip: number;
  belumLunas: number;
  disetujui: number;
};

export async function ringkasDasbor(db: Db): Promise<RingkasDasbor> {
  const [r] = await db.query<{
    total: string; terbit: string; arsip: string; belum_lunas: string; disetujui: string;
  }>(
    `select count(*)::text as total,
            count(*) filter (where p.published_at is not null and p.diarsip_pada is null)::text as terbit,
            count(*) filter (where p.diarsip_pada is not null)::text as arsip,
            count(*) filter (where o.status in ('menunggu_bayar','menunggu_verifikasi'))::text as belum_lunas,
            count(*) filter (where p.setuju_hash is not null)::text as disetujui
       from projects p
       left join lateral (
         select status from orders where project_id = p.id order by dibuat_pada desc, id desc limit 1
       ) o on true`,
  );
  return {
    totalUndangan: Number(r.total),
    terbit: Number(r.terbit),
    arsip: Number(r.arsip),
    belumLunas: Number(r.belum_lunas),
    disetujui: Number(r.disetujui),
  };
}
