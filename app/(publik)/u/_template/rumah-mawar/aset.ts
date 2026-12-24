import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarTaman } from '../taman/susunan';

/* Gambar template Rumah Kaca Mawar. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/rumah-mawar/${nama}.webp`, w, h });

export const MAWAR = g('mawar', 220, 211);
export const TUA = g('mawar-tua', 220, 210);
export const APRIKOT = g('mawar-aprikot', 220, 201);
export const PEONI = g('peoni', 220, 199);
export const KUNCUP = g('kuncup', 220, 230);
export const DELFINIUM = g('delfinium', 220, 213);
export const KELOPAK = g('kelopak', 220, 226);
export const DAUN = g('daun', 220, 221);
export const PINTU = g('pintu', 378, 1400);
export const GEMBOR = g('gembor', 560, 480);
export const POT = g('pot', 460, 395);
export const SEMAK = g('semak', 495, 734);

export const BUNGA = [MAWAR, PEONI, TUA, APRIKOT, KUNCUP];
export const HAMPAR = '/rumah-mawar/hampar.webp';
export const JATUH: Butir[] = [
  { src: KELOPAK.src, ukuran: [9, 16], bobot: 7 }, { src: MAWAR.src, ukuran: [16, 24], bobot: 1 }, { src: PEONI.src, ukuran: [14, 22], bobot: 1 },
];
export const G: GambarTaman = { latar: g('latar', 768, 1376), kiri: g('kiri', 549, 860), kanan: g('kanan', 492, 860), atas: g('atas', 760, 751), hampar: HAMPAR, jatuh: JATUH, bunga: BUNGA, daun: DAUN };

/** Titik mekar di pintu kaca (persen layar), dari bawah ke atas di tiap kolom: mengikuti batang yang merambat. */
export const TITIK = Array.from({ length: 38 }, (_, i) => {
  const kolom = i % 7;
  const lantai = Math.floor(i / 7);
  return { x: 6 + kolom * 14.6 + ((i * 37) % 9) - 4, y: 95 - lantai * 17 - ((i * 23) % 11), u: 58 + ((i * 41) % 44), r: (i * 53) % 90 - 45, b: (i * 3 + lantai) % BUNGA.length };
});
