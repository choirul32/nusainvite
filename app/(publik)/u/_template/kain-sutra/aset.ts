import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Kain Sutra. Kain yang bergerak dihitung di jala.ts dan sutra.ts, bukan gambar. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/kain-sutra/${nama}.webp`, w, h });

export const ALAS = g('alas', 1400, 421);
export const SULAM = g('sulam', 820, 1009);
export const MUTIARA = g('mutiara', 72, 73);
export const PITA = g('pita', 380, 430);
export const ANGGREK = g('anggrek', 323, 360);
export const KOTAK = g('kotak', 506, 620);
export const SENJA = g('senja', 768, 1376);
/* Ornamen sulam dan renda dihitung dan dirender alat/sulam-ks.mjs. */
export const RENDA = '/kain-sutra/renda.webp';
export const SULAM_SUDUT = '/kain-sutra/sulam-sudut.webp';
/** Potret kain dari mesin sendiri: tampil sebelum JS siap dan bila WebGL tidak ada. */
export const TIRAI = '/kain-sutra/tirai.webp';
export const JATUH: Butir[] = [{ src: '/kain-sutra/kelopak.webp', ukuran: [9, 15], bobot: 6 }, { src: '/kain-sutra/melati.webp', ukuran: [12, 17], bobot: 1 }];
export const G: GambarPanggung = { latar: g('latar', 900, 1599), kiri: g('kiri', 764, 760), kanan: g('kanan', 750, 760), jatuh: JATUH };
