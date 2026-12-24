import { angin, bilah, gendang, sekali } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Dinding Bunga: petikan gitar tua bertangga mayor pentatonik, gubahan sendiri, dan bunyi kertas. */
export const suara = suaraTaman({ dasar: 247, sen: [0, 200, 400, 700, 900], alat: 'petik', tempo: 0.27, iring: [-5, -2, -3, -5, -1], melodi: [4, 5, 7, 5, 4, 2, 4, -99, 5, 7, 9, 7, 5, 7, 4, 2, 5, 7, 10] });
const n = suara.nada;

/** Serat kertas putus: letupan-letupan kecil yang rapat. */
export const sobek = (i = 0) => { for (let k = 0; k < 4; k++) sekali(angin(2300 + ((i * 7 + k * 5) % 9) * 420, 0.32, 0.045 + (k % 3) * 0.02), 0.3, k * 0.028); sekali(angin(900, 0.1, 0.16, 'bandpass', 0.03), 0.24); };
/** Lembar besar terlepas dan jatuh. */
export const lepas = () => { [0, 0.05, 0.1, 0.17, 0.23, 0.31].forEach((t, i) => sekali(angin(1500 + (i % 3) * 900, 0.42, 0.09), 0.3, t)); sekali(angin(420, 0.36, 0.7, 'lowpass', 0.25), 0.3, 0.3); };
/** Balok kayu menekan kertas. */
export const cap = (i = 0) => sekali([gendang(96 + (i % 4) * 9, 0.8, 0.13), angin(620, 0.24, 0.08), bilah(420 + (i % 3) * 40, 0.04, 0.1)], 0.42);
export const gulung = () => sekali(angin(1700, 0.14, 1.1, 'bandpass', 0.35), 0.22);
export const denting = (i = 0) => [0, 2, 4].forEach((x, k) => sekali(bilah(n(x + 5 + i), 0.24, 1.4, 2), 0.18, k * 0.08));
export const petikan = (i = 0) => suara.langkah((i * 2) % 8);
