import { angin, bilah, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Tinta Pualam: senar petik rendah bertangga dorian, gubahan sendiri, dan bunyi air, sisir, dan kertas. */
export const suara = suaraTaman({
  dasar: 220, sen: [0, 200, 300, 500, 700, 900, 1000], alat: 'petik', tempo: 0.24,
  iring: [-7, -4, -5, -3, -7], melodi: [4, 7, 8, 7, -99, 9, 8, 7, 4, -99, 5, 7, 11, 9, -99, 11, 14, -99, 14],
});
const n = suara.nada;
let ke = 0;

/** Air tersibak jari. */
export const desir = () => { ke = (ke + 1) % 5; sekali([angin(420 + ke * 90, 0.28, 0.42, 'lowpass', 0.12), petik(n([2, 4, 6, 7, 9][ke]), 0.16, 1.2)], 0.18); };
/** Gigi sisir menyapu air dari atas ke bawah. */
export const sapu = () => { sekali([angin(900, 0.4, 1.3, 'bandpass', 0.5), angin(260, 0.4, 1.4, 'lowpass', 0.6)], 0.22); for (let i = 0; i < 14; i++) sekali(petik(n(11 - Math.floor(i / 1.6)), 0.13, 0.9), 0.2, i * 0.08); };
/** Lembar basah diangkat. */
export const angkat = () => { sekali([angin(2400, 0.3, 0.9, 'bandpass', 0.35), angin(700, 0.3, 1.1, 'lowpass', 0.4)], 0.22); [0, 2, 4, 7, 9].forEach((x, i) => sekali(petik(n(x + 4), 0.3, 1.9), 0.2, 0.35 + i * 0.07)); };
export const tetes = (i = 0) => sekali([bilah(n(7 + i) * 1.5, 0.16, 0.35), petik(n(4 + i), 0.3, 1.5)], 0.22);
export const kertas = () => sekali([angin(3200, 0.26, 0.16, 'highpass'), angin(1300, 0.2, 0.22, 'bandpass', 0.05)], 0.2);
export const kotak = () => { sekali([gendang(150, 0.5, 0.12), angin(1800, 0.3, 0.2)], 0.26); suara.mekar(); };
export const terkumpul = () => { [0, 2, 4, 7, 9, 11].forEach((x, i) => sekali(petik(n(x + 2), 0.32, 1.8), 0.22, i * 0.07)); sekali(tiup(n(9), 0.06, 0.8), 0.14, 0.3); };
