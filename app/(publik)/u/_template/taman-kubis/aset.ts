import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';
import type { NamaLukis } from './bidang-lukis';

/* Gambar template Taman Seribu Sudut. Lukisan benda dibelah menjadi bidang di bidang-lukis.ts. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/taman-kubis/${nama}.webp`, w, h });

export const LUKISAN: Record<NamaLukis, Gambar> = {
  pembuka: g('pembuka', 780, 1394), latar: g('latar', 780, 1395), jendela: g('jendela', 709, 800), buket: g('buket', 707, 800), burung: g('burung', 820, 805),
  rumah: g('rumah', 800, 814), gitar: g('gitar', 578, 1000), meja: g('meja', 820, 777), pintu: g('pintu', 761, 800), kado: g('kado', 800, 830), senja: g('senja', 756, 1364),
};
/** Lukisan yang dilengkapi doa para tamu. */
export const BERSAMA = g('bersama', 760, 946);

export const TULIP = g('tulip', 148, 218);
export const BAKUNG = g('bakung', 220, 190);
export const PIPIT = g('pipit', 213, 170);
export const KUPU = g('kupu', 220, 165);
export const MAWAR = g('mawar', 196, 220);
export const HELAI = g('helai', 56, 220);
export const SOBEK = [g('sobek-1', 127, 220), g('sobek-2', 132, 220)];
export const BUNGA = [TULIP, MAWAR, BAKUNG, KUPU];
export const SEMBUR = [SOBEK[0], MAWAR, SOBEK[1], TULIP, HELAI, KUPU, BAKUNG].map((x, i) => ({ src: x.src, u: i % 2 ? 30 : 24 }));

export const JATUH: Butir[] = [{ src: SOBEK[0].src, ukuran: [5, 9], bobot: 3 }, { src: SOBEK[1].src, ukuran: [5, 9], bobot: 3 }, { src: HELAI.src, ukuran: [6, 10], bobot: 2 }];
export const G: GambarPanggung = { latar: LUKISAN.latar, jatuh: JATUH };
