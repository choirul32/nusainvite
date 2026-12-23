/* Fungsi murni pembuka Galeri Seni: bidang lukisan dibagi kotak; kotak yang tersinari senter dicatat. */

export type Kotak = { x: number; y: number; l: number; t: number };

export const KOLOM = 4;
export const BARIS = 5;
/** Bagian lukisan yang harus tersinari sebelum lampu museum menyala. */
export const CUKUP = 0.6;

/** Tambahkan ke `kena` semua kotak yang titik tengahnya berada di dalam lingkaran cahaya. */
export function sinari(kena: Set<number>, k: Kotak, x: number, y: number, jari: number): Set<number> {
  for (let b = 0; b < BARIS; b++) {
    for (let c = 0; c < KOLOM; c++) {
      const dx = k.x + ((c + 0.5) * k.l) / KOLOM - x;
      const dy = k.y + ((b + 0.5) * k.t) / BARIS - y;
      if (dx * dx + dy * dy <= jari * jari) kena.add(b * KOLOM + c);
    }
  }
  return kena;
}

export const ketemu = (kena: Set<number>) => kena.size >= KOLOM * BARIS * CUKUP;

/** Potongan gambar (sx, sy, sl, st) yang mengisi bidang l×t seperti object-fit: cover, condong ke atas (wajah). */
export function potong(gl: number, gt: number, l: number, t: number): [number, number, number, number] {
  const skala = Math.max(l / gl, t / gt);
  const sl = l / skala;
  const st = t / skala;
  return [(gl - sl) / 2, (gt - st) * 0.3, sl, st];
}
