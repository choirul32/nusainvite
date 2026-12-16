import type { Acara } from '../../../../../lib/undangan.ts';

/* Aturan teks nama untuk tema Biru Senja — murni, tanpa React, supaya bisa diuji
   langsung dengan `node --test` (pola sama dengan app/u/_template/layar.ts).

   Dua nama hidup berdampingan di data: `nama1`/`nama2` adalah nama panggilan
   (disunting di tab Acara) dan `mempelai1.nama`/`mempelai2.nama` adalah nama lengkap
   (disunting di tab Mempelai & teks). Sampul dan boarding pass memakai nama panggilan
   supaya tetap ringkas; profil & itinerary memakai nama lengkap karena di situlah
   orang tua dan Instagram ditampilkan. */

/** Nama pasangan untuk sampul, judul tab, dan boarding pass: nama panggilan lebih dulu. */
export function namaSampul(a: Acara): string {
  return [a.nama1 || a.mempelai1.nama, a.nama2 || a.mempelai2.nama].filter(Boolean).join(' & ') || 'Undangan Pernikahan';
}

/** Nama satu mempelai di profil & itinerary: nama LENGKAP lebih dulu, nama panggilan sebagai cadangan. */
export function namaMempelai(a: Acara, no: 1 | 2): string {
  return no === 1 ? a.mempelai1.nama || a.nama1 : a.mempelai2.nama || a.nama2;
}

/** Halaman itinerary (profil, orang tua, detail acara) hanya berguna bila ada isinya.
    Nama pasangan saja sudah cukup — tanpa itu, undangan yang baru diisi nama panggilan
    kehilangan seluruh halaman beserta nama orang tuanya. */
export function adaProfil(a: Acara): boolean {
  return Boolean(a.quoteTeks || a.nama1 || a.nama2 || a.mempelai1.nama || a.mempelai2.nama);
}
