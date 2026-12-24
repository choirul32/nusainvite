import type { Gambar, Helai } from '../adat/rumpun';

/* Gambar template Payung Geulis dan susunan rumpun bunganya. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/payung-geulis/${nama}.webp`, w, h });

export const PAYUNG = {
  merah: { ...g('payung-merah', 960, 960), nama: 'Merah muda' },
  kuning: { ...g('payung-kuning', 640, 640), nama: 'Kuning' },
  toska: { ...g('payung-toska', 640, 640), nama: 'Toska' },
  ungu: { ...g('payung-ungu', 640, 640), nama: 'Ungu' },
} as const;
export type WarnaPayung = keyof typeof PAYUNG;

export const SAMPING = [g('samping-merah', 560, 525), g('samping-toska', 560, 548)] as const;
export const BUKIT = g('bukit', 1500, 434);
export const MERPATI = g('merpati', 840, 349);

const MAWAR = g('mawar', 220, 175);
const JINGGA = g('mawar-jingga', 220, 200);
const TAGETES = g('tagetes', 200, 200);
const MELATI = g('melati', 148, 146);
const DAUN = g('daun', 200, 185);
const DAUN_TOSKA = g('daun-toska', 109, 190);
const T_MAWAR = g('tangkai-mawar', 241, 640);
const T_SEDAP = g('tangkai-sedap', 114, 640);
const T_KUNING = g('tangkai-kuning', 231, 640);
const T_DAUN = g('tangkai-daun', 212, 640);

const src = (n: string) => `/payung-geulis/${n}.webp`;
export const KELOPAK = [
  { src: src('kelopak'), ukuran: [12, 22] as [number, number], bobot: 5 },
  { src: src('melati'), ukuran: [13, 20] as [number, number], bobot: 2 },
  { src: src('daun-toska'), ukuran: [8, 13] as [number, number], bobot: 1 },
];
export const SAWER = [
  { src: src('koin'), ukuran: [22, 30] as [number, number], bobot: 3 },
  { src: src('koin-miring'), ukuran: [22, 30] as [number, number], bobot: 2 },
  { src: src('permen'), ukuran: [28, 36] as [number, number], bobot: 2 },
  { src: src('permen-kuning'), ukuran: [28, 36] as [number, number], bobot: 2 },
  { src: src('kunyit'), ukuran: [18, 24] as [number, number], bobot: 1 },
  { src: src('melati-kuncup'), ukuran: [16, 22] as [number, number], bobot: 2 },
  { src: src('beras'), ukuran: [26, 34] as [number, number], bobot: 2 },
];

/* Sudut halaman pembuka: rimbun dari pojok, kotak rumpun selebar pojoknya. */
const POJOK: Helai[] = [
  { g: T_DAUN, x: 6, y: 100, t: 118, r: 8, ayun: 3 },
  { g: T_KUNING, x: 30, y: 104, t: 104, r: 26, ayun: 3.4 },
  { g: T_SEDAP, x: 16, y: 104, t: 112, r: 16, ayun: 2.6 },
  { g: T_MAWAR, x: 4, y: 106, t: 92, r: 30, ayun: 2.2 },
  { g: DAUN, x: 52, y: 100, t: 30, r: 40, poros: '30% 100%' },
  { g: DAUN_TOSKA, x: 70, y: 102, t: 30, r: 72 },
  { g: TAGETES, x: 44, y: 98, t: 28, ayun: 4, poros: '50% 50%' },
  { g: MAWAR, x: 20, y: 101, t: 38, ayun: 3, poros: '50% 60%' },
  { g: MELATI, x: 60, y: 104, t: 20, ayun: 5, poros: '50% 50%' },
];
const cermin = (h: Helai[]): Helai[] => h.map((x) => ({ ...x, x: 100 - x.x, r: -(x.r ?? 0), cermin: !x.cermin }));
export const POJOK_KIRI = POJOK;
export const POJOK_KANAN = cermin(POJOK);

/* Bunga di depan kaki mempelai: menutup potongan bawah foto. */
export const DEPAN: Helai[] = [
  { g: T_DAUN, x: 4, y: 102, t: 46, r: -10, ayun: 3 }, { g: T_KUNING, x: 12, y: 104, t: 42, r: 6, cermin: true, ayun: 3.4 },
  { g: T_MAWAR, x: 88, y: 104, t: 44, r: 8, ayun: 2.4 }, { g: T_DAUN, x: 97, y: 102, t: 42, r: 14, cermin: true, ayun: 3 },
  { g: T_SEDAP, x: 80, y: 104, t: 38, r: -8, ayun: 2.8 }, { g: T_SEDAP, x: 21, y: 104, t: 36, r: 8, ayun: 2.8 },
  { g: DAUN, x: 24, y: 100, t: 15, r: -20 }, { g: DAUN, x: 76, y: 100, t: 15, r: 18, cermin: true }, { g: DAUN_TOSKA, x: 50, y: 101, t: 14, r: 4 },
  { g: JINGGA, x: 32, y: 101, t: 17, ayun: 3, poros: '50% 60%' }, { g: TAGETES, x: 44, y: 103, t: 14, ayun: 4, poros: '50% 60%' },
  { g: MAWAR, x: 57, y: 102, t: 17, ayun: 3, poros: '50% 60%' }, { g: MELATI, x: 68, y: 102, t: 11, ayun: 5, poros: '50% 60%' },
  { g: MAWAR, x: 8, y: 103, t: 18, ayun: 3, poros: '50% 60%' }, { g: TAGETES, x: 92, y: 104, t: 16, ayun: 4, poros: '50% 60%' },
  { g: MELATI, x: 18, y: 104, t: 11, ayun: 5, poros: '50% 60%' }, { g: JINGGA, x: 82, y: 104, t: 15, ayun: 3, poros: '50% 60%' },
];

/* Tepi bagian: beberapa tangkai yang tumbuh dari satu sisi. */
export const TEPI: Helai[] = [
  { g: T_DAUN, x: 10, y: 100, t: 190, r: 4, ayun: 3 }, { g: T_MAWAR, x: 44, y: 101, t: 150, r: 12, ayun: 2.4 },
  { g: T_KUNING, x: 26, y: 101, t: 170, r: 8, ayun: 3.4 }, { g: DAUN, x: 66, y: 100, t: 44, r: 30 },
  { g: TAGETES, x: 20, y: 101, t: 46, ayun: 4, poros: '50% 60%' }, { g: MAWAR, x: 56, y: 102, t: 50, ayun: 3, poros: '50% 60%' },
];
export const TEPI_KANAN = cermin(TEPI);
