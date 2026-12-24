import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Tinta Pualam. Lembar marmernya dirender marmer.ts; ornamennya SVG (bingkai, kisi, lipit, jahit). */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/tinta-pualam/${nama}.webp`, w, h });

/** Bak pembuka sebelum WebGL siap, sekaligus cadangannya. */
export const ALIR = g('alir', 540, 1169);
export const SUSUN = g('susun', 880, 951);
export const SISIR = g('sisir', 1100, 226);
export const MEJA = g('meja', 860, 1530);
export const KADO = g('kado', 760, 691);
export const BOTOL = [g('botol-nila', 165, 230), g('botol-bata', 166, 230), g('botol-lumut', 163, 230), g('botol-emas', 165, 230), g('botol-toska', 166, 230), g('botol-plum', 163, 230)];

export const BANGAU = g('bangau', 260, 209);
export const KUPU = g('kupu', 260, 216);
export const PERAHU = g('perahu', 260, 118);
export const BUNGA = g('bunga', 260, 225);
export const HATI = g('hati', 260, 245);
export const DAUN = g('daun', 144, 260);
export const KIPAS = g('kipas', 114, 260);
export const BURUNG = g('burung', 246, 260);
export const LIPATAN = [BANGAU, KUPU, BUNGA, HATI, BURUNG];
export const SERPIH = [g('serpih-1', 77, 110), g('serpih-2', 90, 108), g('serpih-3', 33, 110), g('serpih-4', 79, 110), g('serpih-5', 82, 110), g('serpih-6', 26, 110)];
/** Yang tersembur saat sesuatu berhasil: serpih emas dan lipatan kecil. */
export const SEMBUR = [SERPIH[0], SERPIH[3], KUPU, SERPIH[2], SERPIH[4], BUNGA, SERPIH[5]].map((x, i) => ({ src: x.src, u: i === 2 || i === 5 ? 30 : 15 + (i % 3) * 4 }));

export const JATUH: Butir[] = SERPIH.slice(0, 4).map((s) => ({ src: s.src, ukuran: [5, 10], bobot: 1 }));
export const G: GambarPanggung = { latar: g('latar', 880, 1564), jatuh: JATUH };
