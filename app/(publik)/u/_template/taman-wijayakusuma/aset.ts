import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarTaman } from '../taman/susunan';

/* Gambar template Taman Wijayakusuma. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/taman-wijayakusuma/${nama}.webp`, w, h });

export const WIJAYA = g('wijaya', 220, 216);
export const KUNCUP = g('kuncup', 113, 240);
export const REMBULAN = g('rembulan', 220, 212);
export const HORTENSIA = g('hortensia', 220, 206);
export const MAWAR = g('mawar-biru', 220, 206);
export const MELATI = g('melati', 179, 175);
export const KELOPAK = g('kelopak', 86, 240);
export const WISTERIA = g('wisteria', 206, 240);
export const LAMPION = g('lampion', 420, 889);
export const KUPU = [g('ngengat-1', 190, 188), g('ngengat-2', 190, 188)];
/** Daun sudah menyatu dengan hamparan; di lingkaran bunga dipakai floret wisteria sebagai pengisi. */
export const DAUN = WISTERIA;

export const BUNGA = [WIJAYA, HORTENSIA, REMBULAN, MAWAR, MELATI];
export const HAMPAR = '/taman-wijayakusuma/hampar.webp';
export const JATUH: Butir[] = [
  { src: KELOPAK.src, ukuran: [5, 9], bobot: 6 }, { src: MELATI.src, ukuran: [13, 20], bobot: 3 }, { src: WIJAYA.src, ukuran: [18, 26], bobot: 1 },
];
export const G: GambarTaman = { latar: g('latar', 768, 1376), kiri: g('kiri', 567, 860), kanan: g('kanan', 605, 860), atas: g('atas', 760, 759), hampar: HAMPAR, jatuh: JATUH, bunga: BUNGA, daun: DAUN };
