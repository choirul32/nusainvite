/* Fungsi murni buku Sampul Majalah: geometri lipatan halaman, keputusan saat jari dilepas,
   ukuran huruf nama, dan pemilihan surat utama. */

export type Lipatan = { x: number; k: number; sudut: number };

/** Lipatan pada kemajuan p (0 = rata, 1 = sudah dibalik). `x` = garis lipat (px dari kiri),
    `k` = kemiringan garis di atas/bawah (px), `sudut` = kemiringan untuk bayangan (derajat). */
export function lipatan(p: number, lebar: number, tinggi: number): Lipatan {
  const q = Math.min(1, Math.max(0, p));
  const k = Math.sin(q * Math.PI) * lebar * 0.07;
  return { x: lebar * (1 - q), k, sudut: (Math.atan2(2 * k, tinggi) * 180) / Math.PI };
}

/** Kemajuan lipatan saat jari bergeser `dx` px. Maju: geser ke kiri. Mundur: geser ke kanan. */
export function kemajuan(dx: number, lebar: number, maju: boolean): number {
  const d = Math.max(0, maju ? -dx : dx) / (lebar * 1.3);
  return maju ? Math.min(1, d) : Math.max(0, 1 - d);
}

/** Laju jari (px/ms) dari jejak [waktu, x] 100 ms terakhir. Jari yang sudah berhenti = 0. */
export function lajuJari(jejak: [number, number][], kini: number): number {
  const baru = jejak.filter(([t]) => kini - t <= 100);
  if (baru.length < 2) return 0;
  return (baru[baru.length - 1][1] - baru[0][1]) / Math.max(30, kini - baru[0][0]);
}

/** Jadi dibalik? Cukup geseran seperlima lebar atau sentakan cepat (px/ms) ke arah yang sama. */
export function jadiBalik(dx: number, laju: number, lebar: number, maju: boolean): boolean {
  const arah = maju ? -1 : 1;
  if (laju * arah < -0.3) return false;
  return dx * arah > lebar * 0.2 || (dx * arah > 16 && laju * arah > 0.45);
}

/** Perkiraan lebar teks dalam em untuk huruf Abril Fatface. */
export function lebarTeks(teks: string): number {
  let em = 0;
  for (const h of teks) em += /[mwMW]/.test(h) ? 0.95 : /[&]/.test(h) ? 0.78 : /[A-Z]/.test(h) ? 0.74 : /[iljtfI.,']/.test(h) ? 0.36 : /\s/.test(h) ? 0.25 : 0.55;
  return em;
}

/** Pecah kata ke paling banyak `n` baris dengan baris terpanjang sependek mungkin. */
function bagiBaris(kata: string[], n: number): string[] {
  if (n <= 1 || kata.length <= 1) return [kata.join(' ')];
  let terbaik = [kata.join(' ')];
  const nilai = (b: string[]) => Math.max(...b.map(lebarTeks));
  for (let i = 1; i < kata.length; i++) {
    const calon = [kata.slice(0, i).join(' '), ...bagiBaris(kata.slice(i), n - 1)];
    if (nilai(calon) < nilai(terbaik)) terbaik = calon;
  }
  return terbaik;
}

/** Baris nama di sampul dan ukuran hurufnya dalam cqw, supaya baris terpanjang tetap muat.
    Spasi tak-putus (dipakai setelah "&") tidak pernah menjadi pergantian baris. */
export function ukurNama(nama: string, maks = 35, maksBaris = 2): { baris: string[]; ukuran: number } {
  const kata = nama.trim().split(/ +/).slice(0, 12);
  const penuh = kata.join(' ');
  const baris = penuh.length <= 9 ? [penuh] : bagiBaris(kata, maksBaris);
  const lebar = Math.max(1, ...baris.map(lebarTeks));
  return { baris, ukuran: Math.round(Math.min(maks, 92 / lebar) * 10) / 10 };
}

/** Surat utama: ucapan terpanjang dari 10 yang terbaru. null bila suratnya masih sedikit. */
export function suratUtama<T extends { pesan: string }>(daftar: T[]): T | null {
  if (daftar.length < 3) return null;
  return daftar.slice(0, 10).reduce((a, b) => (b.pesan.length > a.pesan.length ? b : a));
}
