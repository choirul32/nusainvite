import { angin, bilah, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Herbarium: senar petik lembut bertangga mayor enam nada (gubahan sendiri), ulir logam, kayu, kertas, benang. */
export const suara = suaraTaman({ dasar: 330, sen: [0, 200, 400, 700, 900, 1100], alat: 'petik', tempo: 0.27, iring: [-6, -3, -4, -6, -2], melodi: [6, 4, 5, 7, 6, -99, 4, 3, 4, 6, 5, -99, 7, 8, 9, 7, 6, 8, 10] });
const n = suara.nada;

/** Mur berputar satu gigi. */
export const ulir = (i = 0) => sekali([angin(3100 + (i % 3) * 260, 0.22, 0.03), bilah(740 + (i % 4) * 34, 0.05, 0.12)], 0.32);
/** Papan kayu diangkat. */
export const kayu = () => { sekali([gendang(86, 0.7, 0.24), angin(320, 0.5, 0.4, 'lowpass', 0.05)], 0.4); sekali(tiup(142, 0.06, 0.5), 0.3, 0.08); };
/** Papan menekan. */
export const tekan = () => sekali([gendang(64, 1, 0.3), angin(240, 0.6, 0.3, 'lowpass')], 0.42);
/** Selembar kertas digeser. */
export const kertas = (tunda = 0) => { sekali(angin(2600, 0.24, 0.42, 'bandpass', 0.12), 0.32, tunda); sekali(angin(4600, 0.12, 0.2, 'highpass', 0.04), 0.3, tunda + 0.14); };
/** Benang ditarik lewat kertas. */
export const benang = (i = 0) => sekali([angin(5200, 0.1, 0.1, 'bandpass', 0.03), petik(n(6 + (i % 5)), 0.08, 0.5)], 0.26);
export const denting = (i = 0) => [0, 2, 3].forEach((x, k) => sekali(petik(n(x + 5 + i), 0.36, 1.7), 0.24, k * 0.09));
export const petikan = (i = 0) => suara.langkah((i * 2) % 8);
