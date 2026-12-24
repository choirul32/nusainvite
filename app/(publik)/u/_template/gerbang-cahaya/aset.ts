import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Gerbang Cahaya. Ukiran, cincin, dan kaca patri dihitung di pola.ts, bukan gambar. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/gerbang-cahaya/${nama}.webp`, w, h });

export const FASAD = g('fasad', 1100, 1100);
export const DAUN_PINTU = g('pintu', 560, 1003);
export const LENTERA = g('lentera', 359, 820);
export const GANTUNG = [g('gantung-1', 144, 620), g('gantung-2', 82, 620), g('gantung-3', 164, 620)];
export const KOTAK = [g('kotak-tutup', 520, 324), g('kotak-buka', 496, 504)];
export const SENJA = g('senja', 768, 1376);
export const CAHAYA = { pagi: '/gerbang-cahaya/cahaya-pagi.webp', senja: '/gerbang-cahaya/cahaya-senja.webp' };

export const BUNGA = [g('mawar', 179, 166), g('jeruk-bunga', 170, 174), g('melati', 160, 152), g('lili', 179, 196), g('jeruk', 155, 163), g('zaitun', 143, 200)];
export const DAUN = g('daun', 87, 200);
export const KELOPAK = g('kelopak', 129, 154);
export const JATUH: Butir[] = [{ src: KELOPAK.src, ukuran: [8, 14], bobot: 6 }, { src: BUNGA[2].src, ukuran: [13, 19], bobot: 2 }];
export const HAMPAR = '/gerbang-cahaya/hampar.webp';
export const G: GambarPanggung = { latar: g('latar', 768, 1366), kiri: g('kiri', 608, 700), kanan: g('kanan', 579, 760), jatuh: JATUH };
