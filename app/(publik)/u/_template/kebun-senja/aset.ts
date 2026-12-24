import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Kebun Senja. Ornamen perca, tusuk silang, dan kapur berupa SVG yang diulang CSS. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/kebun-senja/${nama}.webp`, w, h });

export const PINTU = g('pintu', 717, 1160);
export const LAMPU = g('lampu', 296, 640);
export const PETI = g('peti', 620, 407);
export const KENDI = g('kendi', 396, 560);
export const OVEN = g('oven', 620, 904);
export const ADONAN = g('adonan', 440, 144);
export const ROTI = g('roti', 440, 148);
export const POHON = g('pohon', 846, 960);
export const KOPER = { tutup: g('peti-tutup', 520, 384), buka: g('peti-buka', 520, 494) };
export const SENJA = g('senja', 760, 1362);
/** Dua pose berdampingan. */
export const AYAM = g('ayam', 739, 420);
export const ANJING = g('anjing', 750, 560);
/** Dilihat dari atas. */
export const PIRING = g('piring', 255, 261);
export const SERBET = g('serbet', 209, 420);
export const SENDOK = g('sendok', 121, 359);
export const LENTERA = g('lentera', 188, 189);
export const TALENAN = g('talenan', 210, 420);
export const IKAT = g('ikat', 220, 420);

export const SERUNI = g('seruni', 220, 220);
export const MAWAR = g('mawar', 220, 202);
export const YARROW = g('yarrow', 220, 195);
export const DURI = g('duri', 201, 260);
export const GANDUM = g('gandum', 82, 260);
export const EUKALIPTUS = g('eukaliptus', 82, 260);
export const LAVENDER = g('lavender', 61, 260);
export const DAUN = g('daun', 144, 260);
export const BUNGA = [SERUNI, MAWAR, YARROW, DURI];
/** Yang tersembur saat sesuatu berhasil. */
export const SEMBUR = [{ src: DAUN.src, u: 20 }, { src: GANDUM.src, u: 34 }, { src: SERUNI.src, u: 24 }, { src: DAUN.src, u: 16 }, { src: MAWAR.src, u: 24 }];

export const JATUH: Butir[] = [{ src: DAUN.src, ukuran: [9, 16], bobot: 5 }, { src: SERUNI.src, ukuran: [11, 16], bobot: 1 }];
export const HAMPAR = '/kebun-senja/hampar.webp';
export const G: GambarPanggung = { latar: g('latar', 820, 1459), kiri: g('kiri', 546, 760), kanan: g('kanan', 510, 760), jatuh: JATUH };
