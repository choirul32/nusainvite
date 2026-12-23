/* Hitungan pembuka "melukis": seberapa banyak kertas sudah terusap dan titik sapuan otomatis.
   Murni, tanpa DOM, supaya bisa diuji langsung. */

export const KOLOM = 12;
export const BARIS = 20;
/** Bagian kertas yang harus terusap sebelum sisanya terisi sendiri. */
export const AMBANG = 0.4;

export type Titik = { x: number; y: number };
export type Petak = { lebar: number; tinggi: number; isi: Uint8Array; terisi: number };

export function buatPetak(lebar: number, tinggi: number): Petak {
  return { lebar, tinggi, isi: new Uint8Array(KOLOM * BARIS), terisi: 0 };
}

/** Jari-jari kuas mengikuti sisi terpendek layar. */
export function jariKuas(lebar: number, tinggi: number): number {
  return Math.min(110, Math.max(44, Math.min(lebar, tinggi) * 0.14));
}

/** Tandai petak yang titik tengahnya terkena kuas. */
export function tandai(p: Petak, { x, y }: Titik, r: number): void {
  const lp = p.lebar / KOLOM;
  const tp = p.tinggi / BARIS;
  for (let b = 0; b < BARIS; b++) {
    for (let k = 0; k < KOLOM; k++) {
      const i = b * KOLOM + k;
      if (p.isi[i] || Math.hypot((k + 0.5) * lp - x, (b + 0.5) * tp - y) > r) continue;
      p.isi[i] = 1;
      p.terisi++;
    }
  }
}

export function porsi(p: Petak): number {
  return p.terisi / p.isi.length;
}

/** Titik antara dua posisi jari, supaya sapuan cepat tidak putus-putus. Titik awal tidak diulang. */
export function sela(dari: Titik, ke: Titik, jarak: number): Titik[] {
  const jauh = Math.hypot(ke.x - dari.x, ke.y - dari.y);
  return Array.from({ length: Math.floor(jauh / jarak) }, (_, i) => {
    const t = ((i + 1) * jarak) / jauh;
    return { x: dari.x + (ke.x - dari.x) * t, y: dari.y + (ke.y - dari.y) * t };
  });
}

/** Sapuan otomatis berkelok dari atas ke bawah yang menutup seluruh layar. */
export function lintasanPenuh(lebar: number, tinggi: number, r: number): Titik[] {
  const baris = Math.ceil(tinggi / (r * 1.25)) + 1;
  const kolom = Math.ceil(lebar / (r * 0.8)) + 1;
  const hasil: Titik[] = [];
  for (let b = 0; b < baris; b++) {
    for (let k = 0; k < kolom; k++) {
      const u = (b % 2 ? kolom - 1 - k : k) / (kolom - 1);
      hasil.push({ x: u * lebar, y: (b / (baris - 1)) * tinggi + Math.sin(u * Math.PI * 2 + b) * r * 0.25 });
    }
  }
  return hasil;
}
