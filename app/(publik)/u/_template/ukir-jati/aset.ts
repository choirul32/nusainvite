import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Ukir Jati. Peta tinggi (t-*) dimuat oleh motif.ts. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/ukir-jati/${nama}.webp`, w, h });

export const LATAR = g('latar', 768, 1366);
export const SENJA = g('senja', 768, 1376);
export const PAHAT = g('pahat', 63, 420);
export const KUAS = g('kuas', 103, 420);
export const PETI = { tutup: g('peti-tutup', 640, 311), buka: g('peti-buka', 640, 518) };
export const SERPIH = [g('serpih-1', 31, 200), g('serpih-2', 35, 200), g('serpih-3', 43, 200), g('serpih-4', 75, 148)];
export const PERADA = g('perada', 141, 174);
export const DAUN = g('daun', 39, 200);
export const BINTANG = g('bintang', 162, 200);

export const SEMBUR_SERPIH = [SERPIH[0], SERPIH[3], SERPIH[2], SERPIH[1]].map((x, i) => ({ src: x.src, u: [34, 20, 32, 28][i] }));
export const SEMBUR_EMAS = [PERADA, DAUN, PERADA, BINTANG, SERPIH[0]].map((x, i) => ({ src: x.src, u: [18, 30, 13, 26, 28][i] }));
/** Urutan panel kisah: burung, rumah, jalan, perahu, payung, meja kopi. */
export const KISAH = [4, 2, 5, 3, 6, 1];

export const JATUH: Butir[] = [{ src: PERADA.src, ukuran: [4, 9], bobot: 1 }];
export const G: GambarPanggung = { latar: LATAR, jatuh: JATUH };
