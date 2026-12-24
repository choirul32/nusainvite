import type { Setelan, Tinta } from './marmer';

/* Resep kertas marmer. Palet dan pola dipisah supaya tiap bagian undangan punya lembarnya sendiri. */
const NILA = '#1b2448'; const BIRU = '#2f5077'; const BATA = '#9b3b28'; const TERA = '#c9774f';
const LUMUT = '#5f6a37'; const SAGE = '#a8ad7e'; const KREM = '#f2e6cc'; const GADING = '#e2cfa8'; const PLUM = '#5b2a40'; const TOSKA = '#2f6d6b';

export const PALET = {
  nila: [[NILA, 0.2], [KREM, 0.018], [BIRU, 0.1], [KREM, 0.05], ['emas', 0.02], [BATA, 0.09], [KREM, 0.026], [NILA, 0.06], [LUMUT, 0.08], [GADING, 0.05], [TERA, 0.045], [NILA, 0.09], [KREM, 0.02], ['emas', 0.014]],
  bata: [[BATA, 0.17], [KREM, 0.02], [TERA, 0.08], [KREM, 0.055], [NILA, 0.05], ['emas', 0.02], [PLUM, 0.09], [KREM, 0.022], [BATA, 0.07], [GADING, 0.06], [NILA, 0.035], [KREM, 0.02], [TERA, 0.04]],
  lumut: [[LUMUT, 0.16], [KREM, 0.02], [SAGE, 0.09], [KREM, 0.05], [NILA, 0.06], ['emas', 0.02], [TOSKA, 0.09], [KREM, 0.022], [LUMUT, 0.08], [GADING, 0.05], [BATA, 0.035], [KREM, 0.022]],
  toska: [[NILA, 0.12], [KREM, 0.02], [TOSKA, 0.12], [KREM, 0.045], [SAGE, 0.06], ['emas', 0.022], [BIRU, 0.1], [KREM, 0.022], [TERA, 0.045], [GADING, 0.045], [NILA, 0.06], [KREM, 0.018]],
  /** Semua warnanya cukup gelap untuk mengisi angka dan huruf. */
  pekat: [[NILA, 0.12], [BATA, 0.05], [NILA, 0.05], [BIRU, 0.07], ['#8a5a14', 0.018], [LUMUT, 0.06], [NILA, 0.08], [PLUM, 0.05]],
  pucat: [['#efe3cb', 0.2], ['#e3d3b2', 0.05], ['#f6eedd', 0.12], ['#c9c3a4', 0.035], ['#f0e4cd', 0.14], ['#d9b795', 0.03], ['#eadcc0', 0.1], ['#b9bfc6', 0.03]],
} satisfies Record<string, Tinta[]>;
export type NamaPalet = keyof typeof PALET;

const POLA = {
  /** Tinta yang baru dituang dan digoyang: belum disisir. */
  aliran: { alun: { besar: 1.55, rapat: 0.4, miring: 0.42 } },
  halus: { alun: { besar: 0.5, rapat: 0.9 }, sisir: [{ jenis: 1, jarak: 0.2, tarik: 0.95, tajam: 2.3, goyang: 0.45 }] },
  zigzag: { alun: { besar: 0.35, rapat: 0.9 }, sisir: [{ jenis: 2, jarak: 0.78, tarik: 1.25, goyang: 0.4 }] },
  bulu: { alun: { besar: 0.4, rapat: 0.8 }, sisir: [{ jenis: 3, jarak: 1.02, tarik: 1.7, tajam: 2.4, goyang: 0.35 }, { jenis: 1, jarak: 0.15, tarik: 0.55, sudut: 1.5708, tajam: 2, goyang: 0.6 }] },
  ombak: { alun: { besar: 0.4, rapat: 0.8 }, sisir: [{ jenis: 2, jarak: 0.92, tarik: 0.62, sudut: 1.5708, goyang: 0.3 }, { jenis: 1, jarak: 0.3, tarik: 1.25, tajam: 1.9, goyang: 0.4 }] },
  silang: { alun: { besar: 0.4, rapat: 0.8 }, sisir: [{ jenis: 1, jarak: 0.62, tarik: 1.1, sudut: 1.5708, tajam: 2.6 }, { jenis: 2, jarak: 0.52, tarik: 1.1, goyang: 0.5 }] },
  pualam: { alun: { besar: 1.6, rapat: 0.42, miring: 0.55 }, pualam: { isi: 0.1 } },
  pualamPekat: { alun: { besar: 1.6, rapat: 0.42, miring: 0.55 }, pualam: { isi: 0.92 } },
} satisfies Record<string, Partial<Setelan>>;
export type NamaPola = keyof typeof POLA;

/** `benih` mengubah letak urat; `besar` memperbesar polanya. */
export function resep(pola: NamaPola, palet: NamaPalet, benih = 0, besar = 1): Setelan {
  const p: Partial<Setelan> = POLA[pola];
  const alun = p.alun ?? { besar: 0, rapat: 1 };
  return {
    ...p, tinta: PALET[palet].map(([w, l]): Tinta => [w, l * besar]),
    alun: { ...alun, benih: benih * 7.31, besar: alun.besar * besar, rapat: alun.rapat / besar },
    sisir: p.sisir?.map((s) => ({ ...s, jarak: s.jarak * besar, tarik: s.tarik * besar })),
  };
}

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Campur tinta dengan air: 0 = pekat, 1 = hampir seputih kertas. */
export function encer(tinta: Tinta[], k: number): Tinta[] {
  if (k <= 0) return tinta;
  const air = hex('#f0e6d1');
  return tinta.map(([w, l]) => {
    const a = w === 'emas' ? hex('#c9a35c') : hex(w);
    return [`#${a.map((v, i) => Math.round(v + (air[i] - v) * k).toString(16).padStart(2, '0')).join('')}`, l];
  });
}
/** Laju halus 0 sampai 1 di antara dua saat. */
export const jalur = (t: number, a: number, b: number) => { const p = Math.max(0, Math.min(1, (t - a) / (b - a))); return p * p * (3 - 2 * p); };
