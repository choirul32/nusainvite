import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';
import type { Kode } from './motif';

/* Gambar template Dinding Bunga. Ubin motif (d-*) dan bunga timbulnya (m-*) dijelaskan di motif.ts. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/dinding-bunga/${nama}.webp`, w, h });

export const LATAR = g('latar', 768, 1366);
export const RUANG = g('ruang', 768, 1365);
export const BALOK = g('balok', 182, 420);
export const KAIT = g('kait', 46, 150);
export const KADO = { tutup: g('kado-tutup', 499, 359), buka: g('kado-buka', 560, 607) };
export const DAUN = g('daun', 80, 200);
export const KELOPAK = g('kelopak', 69, 100);
export const TANGKAI = {
  peoni: g('t-peoni', 400, 379), bakung: g('t-bakung', 373, 400), iris: g('t-iris', 351, 400), cempaka: g('t-cempaka', 400, 397),
  sepatu: g('t-sepatu', 400, 396), kenanga: g('t-kenanga', 400, 369), klematis: g('t-klematis', 288, 400), bugenvil: g('t-bugenvil', 390, 400),
};
export type Tangkai = keyof typeof TANGKAI;
export const KISAH = [g('kisah-1', 360, 352), g('kisah-2', 360, 353), g('kisah-3', 360, 352), g('kisah-4', 360, 352), g('kisah-5', 360, 353), g('kisah-6', 360, 352)];
/** Balok cetak permainan: garis cukil dan bidang warnanya. */
export const CAP = [['Kembang sepatu', 214], ['Bakung', 214], ['Daun', 229], ['Iris', 180], ['Burung', 293], ['Melati', 183]].map(([nama, w], i) => ({ nama: String(nama), w: Number(w), h: 300, garis: `/dinding-bunga/cap-${i + 1}-garis.webp`, isi: `/dinding-bunga/cap-${i + 1}-isi.webp` }));

const LEPAS = [g('b-sepatu', 170, 170), g('b-merah', 170, 170), g('b-klematis', 170, 170), g('b-bakung', 170, 170), g('b-cempaka', 170, 170), g('b-kenanga', 170, 170)];
export const BUNGA = LEPAS.map((x) => x.src);
export const SEMBUR = [LEPAS[0], DAUN, LEPAS[4], KELOPAK, LEPAS[1], DAUN, LEPAS[2], KELOPAK].map((x, i) => ({ src: x.src, u: [40, 26, 36, 18, 38, 22, 36, 16][i] }));

/** Motif tiap potongan contoh di papan doa, supaya bersebelahan selalu beda. */
export const CONTOH: Kode[] = ['sepatu', 'klematis', 'bugenvil', 'bakung', 'iris', 'peoni', 'kenanga', 'cempaka', 'soka'];

export const JATUH: Butir[] = [{ src: KELOPAK.src, ukuran: [6, 11], bobot: 5 }, { src: DAUN.src, ukuran: [8, 13], bobot: 2 }, { src: LEPAS[3].src, ukuran: [13, 18], bobot: 1 }];
export const G: GambarPanggung = { latar: LATAR, jatuh: JATUH };
