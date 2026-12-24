import { angin, bilah, gendang, petik, sekali } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Gerbang Cahaya: petikan dawai bertangga nada teduh, gubahan sendiri. */
export const suara = suaraTaman({
  dasar: 220, sen: [0, 200, 300, 500, 700, 900, 1000], alat: 'petik', tempo: 0.23,
  iring: [-7, -3, -4, -7], melodi: [0, 2, 4, 7, 6, 4, 7, -99, 9, 8, 7, 9, 11, -99, 14],
});
const n = suara.nada;

/** Gerigi cincin saat diputar. */
export const gerigi = () => sekali([gendang(420, 0.22, 0.04), angin(2400, 0.16, 0.03)], 0.2);
/** Cincin mengunci: kayu beradu lalu nada kaca. */
export const kunci = (i: number) => { sekali([gendang(150, 0.8, 0.12), angin(900, 0.4, 0.06)], 0.36); [0, 2, 4].forEach((x, k) => sekali(bilah(n(x + i * 2 + 4), 0.3, 1.9, 2), 0.2, 0.05 + k * 0.07)); };
export const pintuBuka = () => { sekali([gendang(62, 0.9, 0.5), angin(240, 0.8, 2.2, 'lowpass', 0.4)], 0.32); [0.15, 0.42, 0.78, 1.2].forEach((t, i) => sekali(angin(420 + i * 60, 0.18, 0.24, 'bandpass', 0.08), 0.16, t)); };
export const kaca = (i = 0) => sekali(bilah(n(7 + (i % 6)), 0.4, 1.8, 3), 0.22);
export const ubin = (i = 0) => sekali([gendang(300, 0.3, 0.06), petik(n(5 + (i % 7)), 0.4, 1.2)], 0.24);
export const rantai = () => [0, 0.09, 0.17, 0.28].forEach((t, i) => sekali(bilah(1500 + i * 170, 0.09, 0.2), 0.16, t));
export const engsel = () => sekali([angin(520, 0.3, 0.4, 'bandpass', 0.12), gendang(120, 0.4, 0.14)], 0.26);
