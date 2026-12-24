import { angin, bilah, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Kebun Senja: gitar petik bertangga mayor, gubahan sendiri, dan bunyi benda di lumbung. */
export const suara = suaraTaman({
  dasar: 196, sen: [0, 200, 400, 500, 700, 900, 1100], alat: 'petik', tempo: 0.2,
  iring: [-7, -4, -3, -7, -3], melodi: [0, 2, 4, 2, 7, 4, 2, 4, 5, 7, 9, 7, 5, 4, 2, -99, 4, 7, 9, 11, 14],
});
const n = suara.nada;

/** Roda pintu berderit di relnya; makin cepat makin tinggi. */
export const derit = (laju: number) => sekali([tiup(150 + Math.min(1, laju) * 150, 0.07, 0.2), angin(620 + laju * 500, 0.4, 0.16, 'bandpass', 0.05), gendang(70, 0.3, 0.12)], 0.22);
export const bentur = () => sekali([gendang(58, 1, 0.42), angin(300, 0.7, 0.26, 'lowpass')], 0.42);
/** Kord gitar digenjreng. */
export const genjreng = (akar = 0) => [0, 2, 4, 7, 9, 11].forEach((x, i) => sekali(petik(n(x + akar), 0.34, 2), 0.2, i * 0.028));
export const kayu = () => sekali([gendang(210, 0.6, 0.09), angin(900, 0.3, 0.05)], 0.3);
export const keramik = () => sekali([bilah(1260, 0.14, 0.4), gendang(260, 0.4, 0.07)], 0.24);
export const ding = (i = 0) => sekali([bilah(n(14 + i), 0.34, 1.6), petik(n(7 + i), 0.3, 1.4)], 0.24);
export const kucur = (penuh: number) => sekali([tiup(420 + penuh * 520, 0.045, 0.12), angin(1500 + penuh * 900, 0.18, 0.14)], 0.2);
export const teguk = () => [0, 0.24, 0.48, 0.72].forEach((t, i) => sekali([tiup(240 + i * 30, 0.16, 0.1), gendang(130, 0.3, 0.08)], 0.24, t));
export const api = () => sekali([angin(300, 0.6, 1.4, 'lowpass', 0.3), angin(2600, 0.1, 0.05)], 0.3);
export const letik = () => sekali(angin(3200, 0.3, 0.035), 0.16);
export const kapur = () => [0, 0.09, 0.16].forEach((t) => sekali(angin(4200, 0.14, 0.06), 0.14, t));
export const kotek = () => {
  [0, 0.13, 0.26].forEach((t) => sekali([tiup(640, 0.14, 0.07), angin(1300, 0.24, 0.06)], 0.22, t));
  sekali([tiup(900, 0.18, 0.3), angin(1700, 0.24, 0.24)], 0.22, 0.42);
};
export const gonggong = () => [0, 0.26].forEach((t) => { sekali([angin(620, 0.9, 0.12), tiup(300, 0.2, 0.09)], 0.3, t); sekali(tiup(210, 0.16, 0.08), 0.26, t + 0.06); });
export const goyang = () => sekali([angin(2100, 0.12, 0.3, 'bandpass', 0.1)], 0.16);
