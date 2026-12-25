import { randomBytes } from 'node:crypto';
import type { Db } from './db.ts';

/* Alamat publik undangan: /{slug}. Satu tempat untuk membuat, memastikan, dan
   menyegarkan slug.

   Aturan:
   - Sebelum terbit, slug mengikuti nama pasangan dan boleh berubah setiap kali nama
     disimpan (belum ada tautan yang beredar).
   - Setelah terbit (`published_at` terisi), slug dibekukan: tautan tamu sudah tersebar.
   - Proyek lama tanpa slug diberi slug saat pertama kali nama disimpan atau diterbitkan. */

/* Bentuk slug yang sah: huruf kecil, angka, dan tanda hubung; 3-40 karakter.
   Dipakai rute publik untuk menolak alamat aneh sebelum menyentuh database, dan
   form dashboard untuk memberi pesan galat yang sama. */
export const POLA_SLUG = /^[a-z0-9][a-z0-9-]{2,39}$/;

export function slugSah(slug: string): boolean {
  return POLA_SLUG.test(String(slug || ''));
}

/* Kata yang sudah dipakai route lain. Slug yang bentrok harus diberi akhiran acak
   supaya tidak menutupi halaman aplikasi. */
export const TERPAKAI = new Set([
  'app', 'api', 'masuk', 'dasbor', 'p', 'u', 'c', 's', 'status', 'privasi', 'syarat',
  'og', 'ikon', 'template', 'admin', 'www', 'preview', 'pratinjau', 'petugas', 'tamu', 'demo', 'prototipe',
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
   tautan yang sudah dibagikan tidak mati — kecuali slug itu disetel manual oleh admin,
   yang berarti pemilik sengaja memilih alamatnya sendiri. */
export async function segarkanSlug(db: Db, projectId: number): Promise<string | null> {
  const [p] = await db.query<{ slug: string | null; published_at: string | null; slug_manual: boolean; nama1: string | null; nama2: string | null }>(
    `select slug, published_at::text, slug_manual, draft_config->>'nama1' as nama1, draft_config->>'nama2' as nama2
       from projects where id = $1`,
    [projectId],
  );
  if (!p) return null;
  if (p.published_at || p.slug_manual) return p.slug;
  const baru = await slugUnik(db, p.nama1 || '', p.nama2 || '', projectId);
  if (baru === p.slug) return p.slug;
  await db.query(`update projects set slug = $2 where id = $1`, [projectId, baru]);
  return baru;
}

export type HasilUbahSlug =
  | { ok: true; slug: string; lama: string | null; dialihkan: boolean }
  | { ok: false; alasan: string };

/* Ubah alamat publik undangan. Boleh kapan saja, termasuk setelah terbit.
   Slug lama TIDAK dibuang: disimpan di slug_alias dan tetap mengarah ke undangan yang
   sama, supaya tautan yang sudah terkirim ke tamu tidak mati. `slug_manual` mencegah
   regenerasi otomatis dari nama menimpanya di kemudian hari. */
export async function ubahSlug(db: Db, projectId: number, masukan: string): Promise<HasilUbahSlug> {
  const baru = bersihkan(masukan);
  if (!baru) return { ok: false, alasan: 'Alamat publik wajib diisi' };
  if (!slugSah(baru)) {
    return { ok: false, alasan: 'Alamat publik 3–40 karakter: huruf kecil, angka, dan tanda hubung' };
  }
  if (TERPAKAI.has(baru)) return { ok: false, alasan: `"${baru}" dipakai halaman aplikasi lain, pakai nama lain` };

  const [p] = await db.query<{ slug: string | null }>(`select slug from projects where id = $1`, [projectId]);
  if (!p) return { ok: false, alasan: 'Undangan tidak ditemukan' };
  if (p.slug === baru) return { ok: true, slug: baru, lama: null, dialihkan: false };

  /* Slug milik proyek lain tidak boleh direbut. Alias proyek lain juga: alamat itu sudah
     pernah beredar dan harus tetap menunjuk ke pemiliknya. */
  const [dipakai] = await db.query<{ project_id: string }>(
    `select project_id::text from (
       select id as project_id from projects where slug = $1
       union all
       select project_id from slug_alias where slug = $1
     ) x where project_id::bigint <> $2::bigint limit 1`,
    [baru, projectId],
  );
  if (dipakai) return { ok: false, alasan: `"${baru}" sudah dipakai undangan lain` };

  /* Alias milik proyek ini sendiri boleh direbut kembali sebagai slug utama. */
  await db.query(`delete from slug_alias where slug = $1 and project_id = $2`, [baru, projectId]);
  if (p.slug) {
    await db.query(
      `insert into slug_alias (slug, project_id) values ($1, $2)
       on conflict (slug) do update set project_id = excluded.project_id, dibuat_pada = now()`,
      [p.slug, projectId],
    );
  }
  await db.query(`update projects set slug = $2, slug_manual = true where id = $1`, [projectId, baru]);
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, 'slug.ubah', 'projects', $1::text, $2::text::jsonb)`,
    [projectId, JSON.stringify({ lama: p.slug, baru })],
  );
  return { ok: true, slug: baru, lama: p.slug, dialihkan: Boolean(p.slug) };
}

/* Slug lama menunjuk ke proyeknya, bukan ke slug tujuan: rantai A -> B -> C tetap
   mengarah ke alamat terkini tanpa perlu memperbarui baris alias. */
export async function slugDariAlias(db: Db, slug: string): Promise<string | null> {
  const [r] = await db.query<{ slug: string | null }>(
    `select p.slug from slug_alias a join projects p on p.id = a.project_id where a.slug = $1`,
    [slug],
  );
  return r?.slug ?? null;
}
