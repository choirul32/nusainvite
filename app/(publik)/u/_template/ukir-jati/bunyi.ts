import { angin, bilah, gendang, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Ukir Jati: kecapi bertangga lima nada, gubahan sendiri, dan bunyi bengkel kayu. */
export const suara = suaraTaman({ dasar: 220, sen: [0, 200, 400, 700, 900], alat: 'petik', tempo: 0.3, iring: [-5, -3, -4, -5], melodi: [0, 2, 3, 5, 4, 3, 5, 7, -99, 7, 6, 5, 8, 7, 5, 10] });
const n = suara.nada;

/** Palu kayu mengetuk pahat. */
export const ketuk = (i = 0) => sekali([gendang(330 + (i % 4) * 34, 0.55, 0.07), bilah(980 + (i % 3) * 120, 0.05, 0.12), angin(3400, 0.16, 0.05)], 0.32);
/** Pahat menyerut serat. */
export const serut = (i = 0) => sekali(angin(1500 + (i % 4) * 260, 0.24, 0.17, 'bandpass', 0.03), 0.22);
export const usap = () => sekali(angin(5200, 0.07, 0.3, 'bandpass', 0.1), 0.2);
export const derit = () => { [0, 0.17, 0.36, 0.52].forEach((t, i) => sekali(tiup(150 + i * 17, 0.05, 0.2), 0.16, t)); sekali([gendang(66, 0.6, 0.4), angin(240, 0.3, 0.9, 'lowpass', 0.3)], 0.24, 0.1); };
export const denting = (i = 0) => [0, 2, 4].forEach((x, k) => sekali(bilah(n(x + 5 + i), 0.26, 1.5, 2), 0.18, k * 0.08));
export const petikan = (i = 0) => suara.langkah((i * 2) % 8);
