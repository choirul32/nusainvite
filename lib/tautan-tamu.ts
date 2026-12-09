import type { Db } from './db.ts';
import { kunciNama } from './nama-tamu.ts';

/* Tautan undangan tamu.
   Semua tautan baru memakai alamat publik ber-slug (/{slug}/to/{token}) karena itu
   rute yang dirender template baru. Proyek lama yang belum punya slug tetap memakai
   /u/{token} supaya tautan yang sudah tersebar tidak mati. */

export function tautanTamu(dasar: string, slug: string | null, token: string): string {
  const akar = dasar.replace(/\/+$/, '');
  return slug ? `${akar}/${slug}/to/${token}` : `${akar}/u/${token}`;
}

/* Tautan ramah berbasis nama: /{slug}?to=budi. Null bila proyek belum punya slug
   (pemanggil harus fallback ke tautan token). */
export function tautanNama(dasar: string, slug: string | null, nama: string): string | null {
  if (!slug) return null;
  const akar = dasar.replace(/\/+$/, '');
  return `${akar}/${slug}?to=${encodeURIComponent(kunciNama(nama))}`;
}

/* Slug proyek untuk satu tamu (token). Null bila tamu/proyek tidak ada atau tanpa slug. */
export async function slugDariToken(db: Db, token: string): Promise<string | null> {
  const [r] = await db.query<{ slug: string | null }>(
    `select p.slug from guests g join projects p on p.id = g.project_id
      where g.token = $1 and g.dihapus_pada is null`,
    [token],
  );
  return r?.slug ?? null;
}
