import { angin, bilah, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Menara Emas: denting lift, kisi yang dilipat, dan petikan hangat bertangga dorian, gubahan sendiri. */
export const suara = suaraTaman({
  dasar: 262, sen: [0, 200, 300, 500, 700, 900, 1000], alat: 'petik', tempo: 0.24,
  iring: [-7, -4, -5, -3, -7], melodi: [4, 6, 8, 7, -99, 6, 9, 8, 6, -99, 4, 7, 9, 11, -99, 10, 13, -99, 14],
});
const n = suara.nada;

/** Lift tiba. */
export const denting = (pelan = 1) => { sekali(bilah(n(11), 0.34 * pelan, 1.6, 2), 0.22); sekali(bilah(n(9), 0.3 * pelan, 2.2, 2), 0.2, 0.22); };
/** Kisi lipat menutup atau membuka. */
export const kisi = () => { for (let i = 0; i < 9; i++) sekali([angin(3400, 0.2, 0.04, 'highpass'), gendang(250 + (i % 3) * 40, 0.16, 0.04)], 0.2, i * 0.055); };
/** Mesin lift bekerja. */
export const deru = (lama: number) => sekali([angin(150, 0.7, lama, 'lowpass', 0.5), tiup(78, 0.12, lama)], 0.34);
export const lewat = (i: number) => sekali([bilah(n(4 + i), 0.2, 0.8), angin(900, 0.1, 0.2)], 0.2);
export const geser = () => sekali(angin(520, 0.22, 0.9, 'bandpass', 0.3), 0.2);
export const tak = (i = 0) => sekali([bilah(n(9 + (i % 5)), 0.24, 0.8), gendang(380, 0.16, 0.04)], 0.22);
export const klik = () => sekali([gendang(300, 0.3, 0.05), angin(4200, 0.16, 0.03, 'highpass')], 0.26);
/** Pahat menggores kuningan. */
export const gores = (kali: number) => { for (let i = 0; i < kali; i++) sekali([angin(5200, 0.12, 0.07, 'highpass'), petik(n(7 + (i % 5)), 0.12, 0.7)], 0.2, i * 0.13); };
export const peti = () => { sekali([gendang(170, 0.4, 0.09), bilah(n(5), 0.24, 1)], 0.26); suara.mekar(); };
