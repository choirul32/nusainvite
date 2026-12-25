import { angin, bilah, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Lukisan Lama: senar petik ala kecapi tua (gubahan sendiri), usapan kapas basah, tetes, kayu, dan logam. */
export const suara = suaraTaman({ dasar: 294, sen: [0, 200, 400, 500, 700, 900, 1100], alat: 'petik', tempo: 0.23, iring: [-7, -4, -3, -5, -7], melodi: [7, 9, 11, 9, 7, 8, 9, 11, 13, 11, 9, 7, -99, 6, 7, 9, 8, 7, 11, 14] });
const n = suara.nada;

/** Kapas basah menggosok pernis. */
export const gosok = (i = 0) => sekali(angin(1300 + (i % 5) * 170, 0.24, 0.16, 'bandpass', 0.05), 0.3);
/** Kain disapukan lebar. */
export const sapu = (tunda = 0) => sekali(angin(900, 0.4, 0.5, 'bandpass', 0.16), 0.34, tunda);
export const tetes = () => sekali([tiup(980, 0.05, 0.08), bilah(1320, 0.1, 0.5)], 0.24);
export const kayu = () => { sekali([gendang(92, 0.7, 0.22), angin(340, 0.4, 0.3, 'lowpass', 0.04)], 0.4); };
export const kuningan = (i = 0) => sekali(bilah(n(8 + i), 0.36, 2.2, 2), 0.24);
export const denting = (i = 0) => [0, 2, 4].forEach((x, k) => sekali(petik(n(x + 5 + i), 0.38, 1.8), 0.24, k * 0.1));
export const petikan = (i = 0) => suara.langkah((i * 2) % 9);
/** Alat ukir menggores logam. */
export const gores = (i = 0) => sekali([angin(4200 + (i % 3) * 300, 0.14, 0.09, 'bandpass', 0.02), bilah(1500 + (i % 4) * 60, 0.03, 0.12)], 0.26);
