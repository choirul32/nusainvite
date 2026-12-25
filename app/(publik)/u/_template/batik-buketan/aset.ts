import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Batik Buketan. Tiap kain punya dua ubin: k-* berwarna dan g-* garis malamnya saja. Garisnya
   diturunkan dari gambar yang sama (alat/malam.py), jadi keduanya selalu bertumpuk tepat. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/batik-buketan/${nama}.webp`, w, h });

export type KodeKain = 'toska' | 'kuning' | 'pink' | 'biru' | 'mengkudu' | 'hijau' | 'jingga';
/** Ukuran ubin kain sampul; dipakai pintu.tsx supaya kain pembuka dan sampul bertumpuk. */
export const TOSKA = g('k-toska', 670, 1145);
export const SENJA = g('senja', 768, 1156);
export const RUMPUN = [g('rumpun-1', 346, 620), g('rumpun-2', 332, 620), g('rumpun-3', 327, 620), g('rumpun-4', 355, 620)];
export const KADO = { tutup: g('kado-tutup', 460, 399), buka: g('kado-buka', 600, 417) };
export const CANTING = g('canting', 229, 240);
export const KUAS = g('kuas', 72, 260);
export const JEPIT = g('jepit', 25, 110);
export const BURUNG = g('burung', 264, 285);
export const KUPU = [g('kupu-1', 190, 135), g('kupu-2', 190, 137)];
/** Gambar tiap momen: berwarna dan garis malamnya. */
export const KISAH = [1, 2, 4, 6, 5].map((i) => ({ k: g(`kisah-${i}`, 420, 318), g: g(`kisah-${i}-g`, 420, 318) }));
export const DOA = { k: g('doa', 700, 942), g: g('doa-g', 620, 835) };
/** Letak delapan bunga di kain doa (pecahan lebar dan tinggi), urut dari bawah. */
export const BUNGA_DOA: [number, number][] = [[0.335, 0.786], [0.72, 0.773], [0.35, 0.577], [0.683, 0.514], [0.299, 0.363], [0.706, 0.311], [0.367, 0.152], [0.743, 0.17]];

export const LILI = g('lili', 190, 190);
export const ANGGREK = g('anggrek', 190, 190);
export const IRIS = g('iris', 190, 190);
export const ANYELIR = g('anyelir', 190, 190);
export const DAUN = g('daun', 62, 190);
export const KELOPAK = g('kelopak', 57, 190);
export const BUNGA = [LILI.src, ANGGREK.src, IRIS.src, ANYELIR.src];
export const SEMBUR = [LILI, DAUN, ANGGREK, KELOPAK, IRIS, KUPU[1], ANYELIR, KELOPAK].map((x, i) => ({ src: x.src, u: [42, 26, 38, 20, 40, 34, 38, 20][i] }));

export const JATUH: Butir[] = [{ src: KELOPAK.src, ukuran: [6, 10], bobot: 5 }, { src: DAUN.src, ukuran: [7, 11], bobot: 2 }];
export const G: GambarPanggung = { latar: TOSKA, jatuh: JATUH };
