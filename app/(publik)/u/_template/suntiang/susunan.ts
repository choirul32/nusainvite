/* Letak bunga suntiang: tujuh tingkat setengah lingkaran, dari bungo sarunai di bawah, bungo gadang di
   tengah, sampai kambang goyang di puncak. Satuan = lebar kanvas; murni supaya bisa diuji. */

export const RASIO = 0.78;
export const PUSAT = { x: 0.5, y: 0.655 };
const S = 0.86;

export const GAMBAR = ['sarunai', 'bungo-gadang', 'permata', 'bintang', 'goyang'] as const;
export type Tingkat = { r: number; n: number; u: number; g: number[]; sudut: number; /** Kekakuan pegas; makin kecil makin bergoyang. */ kaku: number };

export const TINGKAT: Tingkat[] = [
  { r: 0.29, n: 13, u: 0.071, g: [0], sudut: 83, kaku: 210 },
  { r: 0.329, n: 15, u: 0.071, g: [0], sudut: 84, kaku: 190 },
  { r: 0.369, n: 17, u: 0.071, g: [0, 3], sudut: 84, kaku: 170 },
  { r: 0.412, n: 17, u: 0.08, g: [1, 2], sudut: 85, kaku: 150 },
  { r: 0.457, n: 19, u: 0.078, g: [2, 1], sudut: 85, kaku: 130 },
  { r: 0.496, n: 25, u: 0.06, g: [3], sudut: 86, kaku: 110 },
  { r: 0.486, n: 15, u: 0.118, g: [4], sudut: 80, kaku: 46 },
];

export type Letak = { x: number; y: number; s: number; u: number; g: number; baris: number; kaku: number };

export function susunSuntiang(): Letak[] {
  return TINGKAT.flatMap((t, baris) => Array.from({ length: t.n }, (_, j) => {
    const s = ((-t.sudut + (2 * t.sudut * j) / (t.n - 1)) * Math.PI) / 180;
    return { x: PUSAT.x + Math.sin(s) * t.r * S, y: PUSAT.y - Math.cos(s) * t.r * S, s, u: t.u * S, g: t.g[j % t.g.length], baris, kaku: t.kaku };
  }));
}

/** Ikat kepala emas: jari-jari luar dan tinggi gambarnya. */
export const IKAT = { r: 0.268 * S, lebar: 0.536 * S };
/** Bunga tamu (RSVP) berdiri di puncak tengah. */
export const PUNCAK = { x: PUSAT.x, y: PUSAT.y - 0.5 * S, u: 0.19 };
