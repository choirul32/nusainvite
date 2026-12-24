import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Retak Emas. Bidang porselennya dilukis di kanvas dari motif (glasir.ts), bukan dari berkas jadi. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/retak-emas/${nama}.webp`, w, h });

export const LATAR = g('latar', 780, 1387);
export const KADO = g('kado', 800, 630);
export const MEJA = g('meja', 768, 1376);
/** Ubin bergambar: perahu, rumah, jembatan, gunung, walet, iris. */
export const UBIN = [g('lukis-1', 360, 365), g('lukis-2', 360, 364), g('lukis-3', 360, 365), g('lukis-4', 360, 365), g('lukis-5', 360, 364), g('lukis-6', 360, 365)];
export const NAMA_UBIN = ['Dua perahu', 'Rumah di antara pinus', 'Jembatan', 'Gunung', 'Sepasang walet', 'Bunga iris'];

export const BINTANG = g('bintang', 215, 240);
export const MERAH = g('merah', 193, 212);
export const WALET = g('walet', 210, 240);
export const KUPU = g('kupu', 240, 177);
export const IRIS = g('iris', 159, 240);
export const DAUN = g('daun', 68, 240);
export const KUNCUP = g('kuncup', 100, 240);
export const RANTING = g('ranting', 176, 240);
export const BUNGA = [BINTANG, MERAH, IRIS, KUPU, RANTING];
/** Beling kecil dan serpih emas yang tersembur saat sesuatu berhasil. */
export const BELING = [1, 2, 3, 4, 5, 6].map((i) => g(`beling-${i}`, 90, 90));
export const SEMBUR = [BELING[0], BELING[4], MERAH, BELING[1], BELING[5], BINTANG, BELING[2]].map((x, i) => ({ src: x.src, u: i === 2 || i === 5 ? 26 : 16 + (i % 3) * 4 }));

export const JATUH: Butir[] = [{ src: BELING[4].src, ukuran: [4, 7], bobot: 3 }, { src: BELING[5].src, ukuran: [4, 7], bobot: 3 }, { src: BINTANG.src, ukuran: [6, 9], bobot: 1 }];
export const G: GambarPanggung = { latar: LATAR, jatuh: JATUH };
