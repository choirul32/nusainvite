import { angin, bilah, petik, sekali } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Kain Sutra: desir kain dan petikan harpa yang sangat pelan, gubahan sendiri. */
export const suara = suaraTaman({
  dasar: 261.6, sen: [0, 200, 400, 700, 900], alat: 'petik', tempo: 0.36,
  iring: [-5, -3, -4], melodi: [0, 2, 4, -99, 5, 7, -99, 9],
});
const n = suara.nada;

/** Desir kain; `kuat` 0 sampai 1 mengikuti cepatnya tarikan. */
export const desir = (kuat = 0.5) => sekali([angin(2600, 0.1 + kuat * 0.16, 0.34, 'bandpass', 0.12), angin(900, 0.06 + kuat * 0.1, 0.42, 'bandpass', 0.16)], 0.12);
export const jatuh = () => { sekali([angin(1800, 0.3, 1.1, 'bandpass', 0.3), angin(420, 0.34, 1.5, 'lowpass', 0.5)], 0.18); sekali(angin(260, 0.5, 0.7, 'lowpass', 0.12), 0.2, 1.1); };
export const benang = (i = 0) => sekali(petik(n(5 + (i % 6)), 0.2, 1), 0.1);
export const mutiara = (i = 0) => sekali(bilah(n(10 + (i % 5)), 0.2, 1.5, 2), 0.12);
