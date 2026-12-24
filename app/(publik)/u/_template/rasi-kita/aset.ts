import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Rasi Kita. Ornamennya SVG (skala, kisi, bingkai, sulur); rasinya dihitung di rasi.ts. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/rasi-kita/${nama}.webp`, w, h });

export const FAJAR = g('fajar', 880, 1564);
export const PETI = g('peti', 720, 648);
/** Dua pose berdampingan. */
export const RUBAH = g('rubah', 848, 520);

export const BUNGA = [g('bunga-putih', 145, 170), g('bunga-ungu', 150, 148), g('kristal', 150, 151), g('bunga-biru', 150, 158)];
export const BINTANG = g('bintang', 150, 143);
export const RANTING = g('ranting', 70, 170);
export const BELING = [g('beling-ungu', 50, 170), g('beling-tembaga', 50, 170)];
/** Yang tersembur saat sesuatu berhasil. */
export const SEMBUR = [BINTANG, BELING[0], BUNGA[2], BINTANG, BELING[1], BUNGA[0]].map((x, i) => ({ src: x.src, u: 18 + (i % 3) * 6 }));

/** Tanpa beling: yang gelap dan besar mengganggu bila melintas di wajah. */
export const JATUH: Butir[] = [{ src: BINTANG.src, ukuran: [7, 15], bobot: 4 }, { src: BUNGA[0].src, ukuran: [11, 17], bobot: 1 }];
export const G: GambarPanggung = { latar: g('latar', 880, 1564), kiri: g('kiri', 533, 860), kanan: g('kanan', 519, 820), jatuh: JATUH };
