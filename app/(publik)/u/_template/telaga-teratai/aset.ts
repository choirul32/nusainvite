import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarTaman } from '../taman/susunan';

/* Gambar template Telaga Teratai. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/telaga-teratai/${nama}.webp`, w, h });

export const TERATAI = g('teratai', 220, 230);
export const PUTIH = g('teratai-putih', 220, 218);
export const KUNCUP = g('kuncup', 112, 213);
export const DAUN = g('daun', 215, 203);
export const IRIS = g('iris', 193, 215);
export const LILI = g('lili', 202, 200);
export const LILI_PUTIH = g('lili-putih', 148, 140);
export const KELOPAK = g('kelopak', 99, 185);
export const LENTERA = g('lentera', 560, 385);
export const JEMBATAN = g('jembatan', 1200, 310);
export const KOI = ['/telaga-teratai/koi-1.webp', '/telaga-teratai/koi-2.webp', '/telaga-teratai/koi-3.webp'];

export const BUNGA = [LILI, TERATAI, LILI_PUTIH, PUTIH, IRIS];
export const HAMPAR = '/telaga-teratai/hampar.webp';
export const JATUH: Butir[] = [
  { src: KELOPAK.src, ukuran: [7, 12], bobot: 8 }, { src: LILI.src, ukuran: [16, 24], bobot: 1 }, { src: LILI_PUTIH.src, ukuran: [14, 22], bobot: 1 },
];
export const LATAR = g('latar', 768, 1376);
export const G: GambarTaman = { latar: LATAR, kiri: g('kiri', 887, 860), kanan: g('kanan', 560, 860), atas: g('atas', 526, 800), hampar: HAMPAR, jatuh: JATUH, bunga: BUNGA, daun: DAUN };

/** Teratai di permukaan telaga (persen layar); makin ke bawah makin dekat dan besar. */
export const MENGAPUNG = [[20, 55], [52, 53], [82, 56], [35, 63], [67, 65], [12, 70], [88, 73], [46, 75], [24, 83], [70, 84], [49, 92]].map(([x, y], i) => ({ x, y, u: 46 + (y - 50) * 1.7, putih: i % 3 === 1 }));
