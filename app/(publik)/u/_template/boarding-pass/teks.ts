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

/** Kode bandara tiga huruf dari nama panggilan: "Rani" → "RAN". */
export function kodeNama(nama: string): string {
  const huruf = nama.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();
  return huruf.slice(0, 3) || '♥';
}

/** "Sab, 20 Feb 2027, 09.00" → tanggal dan jam terpisah untuk kolom tiket. */
export function pisahWaktu(teks: string | undefined): { tanggal: string; jam: string } {
  if (!teks) return { tanggal: 'Menyusul', jam: '–' };
  const cocok = /^(.*),\s*(\d{1,2}[.:]\d{2}.*)$/.exec(teks);
  return cocok ? { tanggal: cocok[1], jam: cocok[2] } : { tanggal: teks, jam: '–' };
}

/** Nomor penerbangan Love Airlines dari tanggal acara (zona sesi): 20 Feb → "LV 2002". */
export function nomorPenerbangan(mulai: string | undefined, zona: string | undefined): string {
  const d = mulai ? new Date(mulai) : null;
  if (!d || Number.isNaN(d.getTime())) return 'LV 0001';
  const bagian = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit', timeZone: zona || 'Asia/Jakarta' }).formatToParts(d);
  const ambil = (t: string) => bagian.find((b) => b.type === t)?.value ?? '00';
  return `LV ${ambil('day')}${ambil('month')}`;
}

/** Baris mesin-baca di bawah halaman paspor (hiasan). Gelar setelah koma dibuang. */
export function barisPaspor(nama: string): string {
  const kata = nama.split(',')[0].normalize('NFD').replace(/[^A-Za-z ]/g, '').toUpperCase().split(/\s+/).filter(Boolean);
  return `P<LOVE<${kata.join('<')}`.slice(0, 34).padEnd(34, '<');
}
