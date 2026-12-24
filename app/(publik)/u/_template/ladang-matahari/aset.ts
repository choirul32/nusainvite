import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarTaman } from '../taman/susunan';

/* Gambar template Ladang Matahari. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/ladang-matahari/${nama}.webp`, w, h });

export const MATAHARI = g('matahari', 220, 222);
export const KOSMOS = g('kosmos', 193, 177);
export const DAISY = g('daisy', 220, 221);
export const CORNFLOWER = g('cornflower', 196, 240);
export const KOSMOS_PINK = g('kosmos-pink', 220, 209);
export const RUDBECKIA = g('rudbeckia', 220, 171);
export const KELOPAK = g('kelopak', 69, 240);
export const DAUN = g('daun', 220, 239);
export const BATANG = g('batang', 262, 900);
export const PAPAN = g('papan', 560, 650);
export const DANDELION = g('dandelion', 315, 482);
export const BENIH = g('benih', 174, 320);
export const KUPU = [g('kupu-1', 170, 135), g('kupu-2', 170, 119), g('kupu-3', 170, 115), g('kupu-4', 170, 118)];

export const BUNGA = [MATAHARI, DAISY, KOSMOS, KOSMOS_PINK, RUDBECKIA];
export const HAMPAR = '/ladang-matahari/hampar.webp';
export const JATUH: Butir[] = [
  { src: KELOPAK.src, ukuran: [5, 8], bobot: 7 }, { src: DAISY.src, ukuran: [14, 22], bobot: 1 }, { src: KOSMOS_PINK.src, ukuran: [14, 22], bobot: 1 },
];
export const G: GambarTaman = { latar: g('latar', 768, 1376), kiri: g('kiri', 530, 860), kanan: g('kanan', 548, 860), atas: g('atas', 737, 800), hampar: HAMPAR, jatuh: JATUH, bunga: BUNGA, daun: DAUN };

/** Bunga matahari di panggung: letak (persen lebar), tinggi (svh), dan garis tengah kepala (svh). */
export const BARIS = [[7, 47, 15], [22, 58, 13], [37, 66, 12], [52, 70, 12], [66, 64, 12], [80, 57, 14], [94, 46, 16]].map(([x, t, u], i) => ({ x, t, u, i }));
