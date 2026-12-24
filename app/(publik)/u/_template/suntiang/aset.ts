import type { Gambar, Helai } from '../adat/rumpun';

/* Gambar template Suntiang: sulaman sutra bergradasi (suji cair) dan bunga emas suntiang. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/suntiang/${nama}.webp`, w, h });

export const RUMAH = g('rumah', 1000, 486);
export const BUKIT = g('bukit', 1728, 418);
export const UNTAIAN = g('untaian', 1000, 409);
export const SUDUT = g('sudut', 620, 618);
export const PIRING = g('piring', 440, 440);
export const CARANO = g('carano', 640, 617);
export const BENDI = g('bendi', 760, 408);
export const RODA_BESAR = g('roda-besar', 176, 176);
export const RODA_KECIL = g('roda-kecil', 139, 139);
export const KUPU = g('kupu', 260, 210);

const MAWAR = g('mawar', 210, 185);
const KRISAN = g('krisan', 210, 197);
const UNGU = g('krisan-ungu', 208, 202);
const JINGGA = g('jingga', 113, 124);
const JAMBU = g('jambu', 127, 132);
const KUNCUP = g('kuncup', 199, 267);
const DAUN = g('daun', 194, 181);
const SULUR = g('sulur', 133, 300);

export const TABUR = [
  { src: JAMBU.src, ukuran: [12, 20] as [number, number], bobot: 3 }, { src: JINGGA.src, ukuran: [10, 16] as [number, number], bobot: 2 },
  { src: '/suntiang/bintang.webp', ukuran: [12, 20] as [number, number], bobot: 3 },
];

const P = '50% 55%';
/* Bunga sulam di kaki panggung. */
export const DEPAN: Helai[] = [
  { g: SULUR, x: 5, y: 102, t: 40, r: -12, ayun: 3 }, { g: SULUR, x: 95, y: 102, t: 42, r: 12, cermin: true, ayun: 3 }, { g: KUNCUP, x: 17, y: 103, t: 30, r: -8, ayun: 3 },
  { g: KUNCUP, x: 84, y: 103, t: 30, r: 10, cermin: true, ayun: 3 }, { g: SULUR, x: 27, y: 104, t: 28, r: 4, cermin: true, ayun: 3.4 }, { g: SULUR, x: 74, y: 104, t: 26, r: -4, ayun: 3.4 },
  { g: DAUN, x: 30, y: 102, t: 15, r: -14 }, { g: DAUN, x: 70, y: 102, t: 15, r: 12 }, { g: DAUN, x: 50, y: 102, t: 14 }, { g: DAUN, x: 11, y: 102, t: 16, r: -20 }, { g: DAUN, x: 89, y: 102, t: 16, r: 18 },
  { g: MAWAR, x: 40, y: 105, t: 18, ayun: 3, poros: P }, { g: KRISAN, x: 60, y: 105, t: 19, ayun: 3, poros: P }, { g: UNGU, x: 22, y: 105, t: 17, ayun: 3, poros: P },
  { g: MAWAR, x: 79, y: 106, t: 19, ayun: 3, poros: P }, { g: JINGGA, x: 50, y: 105, t: 10, ayun: 5, poros: P }, { g: JAMBU, x: 31, y: 106, t: 10, ayun: 5, poros: P },
  { g: JAMBU, x: 70, y: 106, t: 9, ayun: 5, poros: P }, { g: KRISAN, x: 6, y: 106, t: 18, ayun: 3, poros: P }, { g: UNGU, x: 95, y: 106, t: 17, ayun: 3, poros: P },
];
/* Rumpun di bawah potret mempelai: menutup ujung dinding rumah gadang. */
export const KAKI: Helai[] = [
  { g: SULUR, x: 8, y: 100, t: 38, r: -16, ayun: 3 }, { g: DAUN, x: 22, y: 98, t: 17, r: -24 }, { g: MAWAR, x: 15, y: 103, t: 21, ayun: 3, poros: P }, { g: JINGGA, x: 28, y: 102, t: 10, ayun: 5, poros: P },
  { g: SULUR, x: 92, y: 100, t: 36, r: 16, cermin: true, ayun: 3 }, { g: DAUN, x: 79, y: 98, t: 17, r: 22 }, { g: KRISAN, x: 86, y: 103, t: 21, ayun: 3, poros: P }, { g: JAMBU, x: 73, y: 102, t: 11, ayun: 5, poros: P },
];
/* Bunga di tepi bingkai galeri; dipakai bergantian. */
export const HIAS_RAM: Helai[][] = [
  [{ g: DAUN, x: 14, y: 84, t: 24, r: -40, poros: P }, { g: MAWAR, x: 14, y: 97, t: 25, poros: P, ayun: 3 }, { g: JINGGA, x: 32, y: 104, t: 13, poros: P, ayun: 5 }],
  [{ g: DAUN, x: 88, y: 84, t: 24, r: 40, poros: P }, { g: UNGU, x: 87, y: 98, t: 25, poros: P, ayun: 3 }, { g: JAMBU, x: 68, y: 104, t: 14, poros: P, ayun: 5 }],
  [{ g: DAUN, x: 86, y: 22, t: 22, r: 140, poros: P }, { g: KRISAN, x: 85, y: 28, t: 26, poros: P, ayun: 3 }, { g: JINGGA, x: 97, y: 42, t: 12, poros: P, ayun: 5 }],
];
