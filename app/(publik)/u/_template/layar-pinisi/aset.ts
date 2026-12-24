import type { Gambar } from '../adat/rumpun';

/* Gambar dan bentuk layar template Layar Pinisi. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/layar-pinisi/${nama}.webp`, w, h });

export const KAPAL = g('kapal', 1000, 613);
export const OMBAK = [g('ombak-ungu', 1400, 277), g('ombak-magenta', 1400, 339), g('ombak-jingga', 1400, 382)] as const;
export const DAHAN = g('dahan', 640, 528);
export const BOSARA = g('bosara', 560, 167);
export const TUDUNG = g('tudung', 548, 493);

const src = (n: string) => `/layar-pinisi/${n}.webp`;
export const KELOPAK = [
  { src: src('kelopak'), ukuran: [12, 20] as [number, number], bobot: 4 }, { src: src('magenta'), ukuran: [16, 26] as [number, number], bobot: 2 },
  { src: src('jingga'), ukuran: [15, 24] as [number, number], bobot: 2 }, { src: src('putih'), ukuran: [13, 20] as [number, number], bobot: 1 },
];

/** Tujuh layar pinisi dalam bidang gambar kapal 1501x920, urut dari yang digambar paling belakang. `poros`
    adalah titik pasangnya; dari sana layar mengembang. `jahit` = garis sambungan kain. */
export type Layar = { d: string; jahit: string; poros: [number, number]; warna: [string, string] };
export const LAYAR: Layar[] = [
  { d: 'M902 308L655 146Q560 420 560 684Q740 716 922 704Q900 500 902 308Z', jahit: 'M640 220Q770 300 903 396M600 380Q750 440 905 500M572 540Q740 590 912 604', poros: [902, 300], warna: ['#ffb347', '#e8553a'] },
  { d: 'M455 398L256 280Q170 460 168 622Q320 690 480 700Q456 540 455 398Z', jahit: 'M232 340Q340 400 456 470M196 450Q330 520 460 560M176 560Q320 625 470 636', poros: [455, 392], warna: ['#f0559b', '#b3166c'] },
  { d: 'M889 26Q760 70 668 136Q790 210 899 280Q884 150 889 26Z', jahit: 'M820 66Q850 160 896 230M745 100Q800 180 860 238', poros: [893, 280], warna: ['#8f4fc4', '#5a2a92'] },
  { d: 'M448 164Q340 206 264 268Q360 322 452 374Q442 270 448 164Z', jahit: 'M394 190Q420 270 450 320M330 226Q376 290 420 330', poros: [452, 374], warna: ['#25a987', '#0c6f5a'] },
  { d: 'M921 316Q1000 470 958 654Q1110 662 1232 628Q1062 480 921 316Z', jahit: 'M950 420Q1020 470 1090 510M966 540Q1070 570 1170 590', poros: [921, 316], warna: ['#ffd15c', '#f0912f'] },
  { d: 'M907 190Q1010 390 1000 586Q1190 610 1338 588Q1110 400 907 190Z', jahit: 'M960 300Q1040 370 1120 412M1000 450Q1120 500 1240 520', poros: [907, 190], warna: ['#f27aa8', '#cf2f74'] },
  { d: 'M899 42Q1040 260 1066 500Q1270 556 1444 550Q1150 310 899 42Z', jahit: 'M980 160Q1080 250 1180 316M1048 340Q1190 420 1320 450', poros: [899, 42], warna: ['#c9b3f2', '#7d57c8'] },
];
