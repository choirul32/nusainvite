import type { Gambar, Helai } from '../adat/rumpun';

/* Gambar template Taman Jepun: lukisan flora gaya Pengosekan (Ubud). */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/taman-jepun/${nama}.webp`, w, h });

export const LATAR = g('latar', 768, 1376);
/** Belahan kiri; belahan kanan memakai gambar yang sama dan dicerminkan. */
export const CANDI = g('candi', 383, 1420);
export const PENJOR = g('penjor', 351, 1180);
export const DAUN_KIRI = g('daun-kiri', 552, 900);
export const DAUN_KANAN = g('daun-kanan', 639, 860);
export const DAHAN = g('dahan', 638, 649);
export const BOKOR = g('bokor', 760, 760);
export const TERATAI = g('teratai', 287, 263);
export const KELOPAK = g('kelopak', 119, 240);
export const JEPUN = g('jepun', 200, 190);
export const JEPUN_MERAH = g('jepun-merah', 200, 188);
export const GUMITIR = g('gumitir', 200, 198);
export const GUMITIR_KUNING = g('gumitir-kuning', 200, 198);
export const UNGU = g('ungu', 200, 194);
export const PADMA = g('padma', 200, 192);

export const JATUH = [
  { src: JEPUN.src, ukuran: [18, 30] as [number, number], bobot: 5 },
  { src: JEPUN_MERAH.src, ukuran: [16, 26] as [number, number], bobot: 2 },
  { src: KELOPAK.src, ukuran: [8, 13] as [number, number], bobot: 3 },
];

const P = '50% 50%';
/* Bunga di sekeliling lengkung potret; pangkal di tengah bunga supaya mekar berputar. */
export const KALUNG: Helai[] = [
  { g: JEPUN, x: 90, y: 104, t: 24, r: 10, ayun: 5, poros: P }, { g: JEPUN_MERAH, x: 74, y: 108, t: 19, r: -20, ayun: 5, poros: P },
  { g: GUMITIR, x: 101, y: 94, t: 17, ayun: 4, poros: P }, { g: JEPUN, x: 60, y: 107, t: 15, r: 40, ayun: 6, poros: P },
  { g: GUMITIR_KUNING, x: 104, y: 84, t: 12, ayun: 4, poros: P },
];
export const KALUNG_KIRI: Helai[] = KALUNG.map((h) => ({ ...h, x: 100 - h.x, r: -(h.r ?? 0) }));

/* Bunga di kedua ujung lontar RSVP dan di penutup. */
export const UJUNG: Helai[] = [
  { g: JEPUN, x: 4, y: 62, t: 17, r: -14, ayun: 4, poros: P }, { g: JEPUN_MERAH, x: 0, y: 96, t: 12, r: 24, ayun: 5, poros: P },
  { g: JEPUN, x: 97, y: 92, t: 15, r: 30, ayun: 4, poros: P }, { g: GUMITIR, x: 101, y: 58, t: 9, ayun: 5, poros: P },
];
