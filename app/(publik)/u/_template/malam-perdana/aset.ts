import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Malam Perdana. Ornamennya SVG (karpet, bingkai, kisi) dan bidang.ts. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/malam-perdana/${nama}.webp`, w, h });

export const GEDUNG = g('gedung', 768, 1376);
export const TIRAI = g('tirai', 640, 1147);
export const MESIN = g('mesin', 443, 1000);
export const KURSI = g('kursi', 357, 520);
export const KOTAK = g('kotak', 251, 332);
export const PROYEKTOR = g('proyektor', 525, 640);
/** Dua pose berdampingan. */
export const PETUGAS = g('petugas', 729, 640);
export const KUCING = g('kucing', 807, 470);

export const JAGUNG = [g('jagung-1', 120, 122), g('jagung-2', 120, 102), g('jagung-3', 120, 111), g('jagung-4', 120, 106), g('jagung-5', 120, 132)];
export const KARAMEL = g('karamel', 120, 123);
export const BIJI = g('biji', 120, 141);
/** Yang tersembur saat sesuatu berhasil. */
export const SEMBUR = [...JAGUNG, KARAMEL].map((x, i) => ({ src: x.src, u: 20 + (i % 3) * 5 }));

export const JATUH: Butir[] = JAGUNG.slice(0, 4).map((x) => ({ src: x.src, ukuran: [9, 16], bobot: 1 }));
export const G: GambarPanggung = { latar: g('latar', 880, 1565), jatuh: JATUH };
