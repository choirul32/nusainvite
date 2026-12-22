/* Stiker yang ditempel tamu bersama ucapannya (template Rapor Cinta). Disimpan sebagai teks
   "jenis:x:y" di ucapan.stiker; x dan y adalah persen posisi di papan. Murni, dipakai server
   (validasi) dan klien (menggambar). */

export const JENIS_STIKER = ['bintang', 'hati', 'senyum', 'seratus', 'pensil', 'pesawat'] as const;
export type JenisStiker = (typeof JENIS_STIKER)[number];
export type Stiker = { jenis: JenisStiker; x: number; y: number };

/** Batas posisi supaya stiker tidak terpotong tepi papan. */
export const TEPI_STIKER = { min: 10, maks: 90 } as const;

export function jepitStiker(n: number): number {
  return Math.round(Math.min(TEPI_STIKER.maks, Math.max(TEPI_STIKER.min, n)));
}

export function tulisStiker(s: Stiker): string {
  return `${s.jenis}:${s.x}:${s.y}`;
}

/** null bila kosong, jenisnya tidak dikenal, atau posisinya di luar batas. */
export function bacaStiker(v: unknown): Stiker | null {
  const m = /^([a-z]{1,12}):(\d{1,2}):(\d{1,2})$/.exec(typeof v === 'string' ? v : '');
  if (!m) return null;
  const jenis = JENIS_STIKER.find((j) => j === m[1]);
  const x = Number(m[2]);
  const y = Number(m[3]);
  if (!jenis || jepitStiker(x) !== x || jepitStiker(y) !== y) return null;
  return { jenis, x, y };
}
