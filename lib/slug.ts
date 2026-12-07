import { randomBytes } from 'node:crypto';
import type { Db } from './db.ts';

/* Alamat publik undangan: /{slug}. Satu tempat untuk membuat, memastikan, dan
   menyegarkan slug.

   Aturan:
   - Sebelum terbit, slug mengikuti nama pasangan dan boleh berubah setiap kali nama
     disimpan (belum ada tautan yang beredar).
   - Setelah terbit (`published_at` terisi), slug dibekukan: tautan tamu sudah tersebar.
   - Proyek lama tanpa slug diberi slug saat pertama kali nama disimpan atau diterbitkan. */

/* Kata yang sudah dipakai route lain. Slug yang bentrok harus diberi akhiran acak
   supaya tidak menutupi halaman aplikasi. */
export const TERPAKAI = new Set([
  'app', 'api', 'masuk', 'dasbor', 'p', 'u', 'c', 's', 'status', 'privasi', 'syarat',
  'og', 'ikon', 'template', 'admin', 'www', 'preview', 'pratinjau', 'petugas', 'tamu',
  '_next', 'favicon.ico', 'robots.txt', 'sitemap.xml',
]);

export function bersihkan(s: string): string {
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
  const satu = bersihkan(nama1);
  const dua = bersihkan(nama2);
  let dasar = `${satu}-${dua}`.replace(/^-|-$/g, '');
  /* Nama panjang dipotong di batas kata: alamat publik harus bisa dibaca dan
     diketik ulang, bukan "muhammad-choirul-anwar-s-kom-wulan-hasan". */
  if (dasar.length > 40) {
    const pendek = `${satu.split('-')[0]}-${dua.split('-')[0]}`.replace(/^-|-$/g, '');
    dasar = (pendek.length >= 3 ? pendek : dasar.slice(0, 40)).slice(0, 40).replace(/-$/, '');
  }
  let calon = dasar || 'undangan';
  if (calon.length < 3) calon = `undangan-${acak()}`;
  if (TERPAKAI.has(calon)) calon = `${calon}-${acak()}`;
  return calon;
}

/* Slug yang belum dipakai proyek lain (mengabaikan proyek itu sendiri). */
export async function slugUnik(
  db: Db,
  nama1: string,
  nama2: string,
  projectId?: number,
): Promise<string> {
  const dasar = slugDari(nama1, nama2);
  for (let i = 0; i < 8; i++) {
    const calon = i === 0 ? dasar : `${dasar.slice(0, 32)}-${randomBytes(2).toString('hex')}`;
    const ada = await db.query(
      `select 1 from projects where slug = $1 and ($2::bigint is null or id <> $2::bigint)`,
      [calon, projectId ?? null],
    );
    if (ada.length === 0) return calon;
  }
  return `${dasar.slice(0, 24)}-${randomBytes(4).toString('hex')}`;
}

/* Beri slug bila belum ada. Nama diambil dari draft; tanpa nama dipakai slug netral.
   Tidak mengubah slug yang sudah ada. */
export async function pastikanSlug(db: Db, projectId: number): Promise<string | null> {
  const [p] = await db.query<{ slug: string | null; nama1: string | null; nama2: string | null }>(
    `select slug, draft_config->>'nama1' as nama1, draft_config->>'nama2' as nama2
       from projects where id = $1`,
    [projectId],
  );
  if (!p) return null;
  if (p.slug) return p.slug;
  const slug = await slugUnik(db, p.nama1 || '', p.nama2 || '', projectId);
  await db.query(`update projects set slug = $2 where id = $1 and slug is null`, [projectId, slug]);
  return slug;
}

/* Sebelum terbit, slug mengikuti nama pasangan. Setelah terbit, dibekukan supaya
   tautan yang sudah dibagikan tidak mati. */
export async function segarkanSlug(db: Db, projectId: number): Promise<string | null> {
  const [p] = await db.query<{ slug: string | null; published_at: string | null; nama1: string | null; nama2: string | null }>(
    `select slug, published_at::text, draft_config->>'nama1' as nama1, draft_config->>'nama2' as nama2
       from projects where id = $1`,
    [projectId],
  );
  if (!p) return null;
  if (p.published_at) return p.slug;
  const baru = await slugUnik(db, p.nama1 || '', p.nama2 || '', projectId);
  if (baru === p.slug) return p.slug;
  await db.query(`update projects set slug = $2 where id = $1`, [projectId, baru]);
  return baru;
}
