/* Satu-satunya sumber waktu pembuka (milidetik sejak siger diketuk). CSS menerimanya lewat variabel
   --t-* di akar, bunyi lewat tabuhan(), jadi gerak dan suara tidak bisa berselisih. */

export const WAKTU = { sulam: 2300, buka: 2400, pesta: 2600, puncak: 5400, mempelai: 6300, nama: 7200, selesai: 8600 } as const;

/** Versi singkat untuk kunjungan berikutnya: tanpa sulaman panjang dan tarian. */
export const WAKTU_SINGKAT = { sulam: 500, buka: 500, pesta: 500, puncak: 700, mempelai: 1000, nama: 1500, selesai: 2400 } as const;

export type Waktu = { [K in keyof typeof WAKTU]: number };

export function gayaWaktu(w: Waktu): Record<string, string> {
  return Object.fromEntries(Object.entries(w).map(([k, v]) => [`--t-${k}`, `${v}ms`]));
}
