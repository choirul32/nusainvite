import { angin, bilah, gendang, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Batik Buketan: bilah bambu bertangga lima nada, gubahan sendiri, dan bunyi air pewarna. */
export const suara = suaraTaman({ dasar: 294, sen: [0, 200, 500, 700, 900], alat: 'bilah', tempo: 0.25, iring: [-5, -3, -4, -5, -2], melodi: [5, 7, 8, 7, 5, 4, 5, -99, 7, 8, 10, 8, 7, 5, 7, -99, 8, 10, 12] });
const n = suara.nada;

/** Tetes air: nada pendek yang naik. */
export const tetes = (i = 0) => { sekali([tiup(520 + (i % 5) * 90, 0.12, 0.07), angin(1900, 0.1, 0.04)], 0.3); sekali(tiup(880 + (i % 4) * 110, 0.07, 0.05), 0.26, 0.05); };
/** Kain masuk ke bak. */
export const cebur = () => { sekali([angin(520, 0.6, 0.5, 'lowpass', 0.04), angin(1700, 0.22, 0.34), gendang(92, 0.3, 0.2)], 0.4); [0.16, 0.27, 0.41].forEach((t, i) => sekali(tiup(480 + i * 130, 0.1, 0.07), 0.26, t)); };
/** Kain diangkat, airnya menetes. */
export const angkat = () => { sekali(angin(1300, 0.2, 0.6, 'bandpass', 0.2), 0.3); [0.3, 0.42, 0.5, 0.66, 0.78].forEach((t, i) => sekali(tiup(640 + ((i * 3) % 5) * 120, 0.07, 0.05), 0.24, t)); };
/** Malam luruh di air panas. */
export const lorod = () => { sekali(angin(3400, 0.2, 1.1, 'highpass', 0.3), 0.3); suara.mekar(); };
/** Ujung canting menggores kain. */
export const canting = (i = 0) => sekali([angin(2500 + (i % 3) * 300, 0.16, 0.1, 'bandpass', 0.02), bilah(n(5 + (i % 6)), 0.08, 0.5, 2)], 0.3);
export const denting = (i = 0) => [0, 2, 4].forEach((x, k) => sekali(bilah(n(x + 5 + i), 0.24, 1.4, 2), 0.2, k * 0.08));
export const petik = (i = 0) => suara.langkah((i * 2) % 8);
