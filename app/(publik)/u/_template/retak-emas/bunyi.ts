import { angin, bilah, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Retak Emas: denting porselen dan senar petik bertangga pentatonik, gubahan sendiri. */
export const suara = suaraTaman({
  dasar: 294, sen: [0, 200, 400, 700, 900], alat: 'bilah', tempo: 0.23,
  iring: [-5, -3, -4, -2, -5], melodi: [5, 7, 9, 8, -99, 7, 10, 9, 7, -99, 6, 8, 10, 12, -99, 11, 14, -99, 15],
});
const n = suara.nada;

/** Keping diangkat dari kain. */
export const angkat = () => sekali([angin(2600, 0.14, 0.09, 'highpass'), bilah(n(9), 0.12, 0.3)], 0.2);
/** Dua keping beradu lalu emas mengalir. */
export const denting = (i = 0) => { sekali([bilah(n(8 + (i % 6)) * 2, 0.3, 0.9), bilah(n(5 + (i % 6)), 0.24, 1.6, 2), gendang(320, 0.24, 0.05)], 0.24); sekali(petik(n(3 + (i % 6)), 0.26, 1.7), 0.2, 0.09); };
/** Semua keping merapat berurutan. */
export const rapat = () => { for (let i = 0; i < 9; i++) sekali([bilah(n(6 + i) * 2, 0.2, 0.7), gendang(300 + i * 22, 0.18, 0.05)], 0.2, 0.06 + i * 0.075); };
/** Emas menyala di semua urat. */
export const menyala = () => { [0, 2, 4, 5, 7, 9, 11].forEach((x, i) => sekali(bilah(n(x + 3), 0.3, 2.6, 2), 0.2, i * 0.055)); sekali([tiup(n(5), 0.07, 1.8), tiup(n(10), 0.05, 1.8)], 0.2, 0.1); };
export const alir = () => { sekali(tiup(n(7), 0.05, 1.1), 0.18); [2, 4, 6, 9, 11].forEach((x, i) => sekali(petik(n(x), 0.24, 1.6), 0.2, i * 0.12)); };
export const tak = (i = 0) => sekali([bilah(n(10 + (i % 5)), 0.26, 0.8), gendang(420, 0.16, 0.04)], 0.24);
export const kotak = () => { sekali([gendang(210, 0.4, 0.08), bilah(n(6), 0.24, 0.9)], 0.26); suara.mekar(); };
