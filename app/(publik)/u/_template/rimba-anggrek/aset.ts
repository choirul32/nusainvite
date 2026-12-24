import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarTaman } from '../taman/susunan';

/* Gambar template Rimba Anggrek. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/rimba-anggrek/${nama}.webp`, w, h });

export const PUTIH = g('anggrek-putih', 220, 188);
export const ANGGREK = g('anggrek', 220, 187);
export const VANDA = g('vanda', 220, 210);
export const CYMBIDIUM = g('cymbidium', 220, 189);
export const CATTLEYA = g('cattleya', 220, 230);
export const KUNCUP = g('kuncup', 187, 178);
export const KELOPAK = g('kelopak', 159, 240);
export const DAUN = g('pakis', 136, 240);
export const TIRAI = [g('tirai-a', 570, 1150), g('tirai-b', 610, 1150)] as const;
export const PAPAN = g('papan', 560, 798);
export const KUPU = [g('kupu-1', 200, 153), g('kupu-2', 200, 148), g('kupu-3', 200, 154), g('kupu-4', 200, 152)];
export const MADU = [g('madu-1', 220, 254), g('madu-2', 220, 173), g('madu-3', 220, 144)] as const;

export const BUNGA = [ANGGREK, PUTIH, VANDA, CYMBIDIUM, CATTLEYA];
export const HAMPAR = '/rimba-anggrek/hampar.webp';
export const JATUH: Butir[] = [
  { src: KELOPAK.src, ukuran: [9, 15], bobot: 6 }, { src: PUTIH.src, ukuran: [16, 24], bobot: 1 }, { src: VANDA.src, ukuran: [14, 22], bobot: 1 },
];
export const G: GambarTaman = { latar: g('latar', 768, 1376), kiri: g('kiri', 478, 860), kanan: g('kanan', 537, 860), atas: g('atas', 760, 785), hampar: HAMPAR, jatuh: JATUH, bunga: BUNGA, daun: DAUN };
