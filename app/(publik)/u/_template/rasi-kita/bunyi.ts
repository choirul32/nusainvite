import { angin, bilah, gendang, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Rasi Kita: bilah kaca bertangga lidia, gubahan sendiri. Tiap bintang yang tersambung menaikkan satu nada. */
export const suara = suaraTaman({
  dasar: 294, sen: [0, 200, 400, 600, 700, 900, 1100], alat: 'bilah', tempo: 0.27,
  iring: [-7, -3, -5, -7], melodi: [4, 7, 8, 11, -99, 9, 7, 8, 4, -99, 6, 7, 11, 14, -99, 14],
});
const n = suara.nada;

export const sambung = (i: number) => sekali([bilah(n(3 + i), 0.36, 1.7, 2), bilah(n(10 + i), 0.12, 1.1)], 0.24);
/** Dua sosok bertemu. */
export const temu = () => [0, 2, 4, 6, 8, 11].forEach((x, i) => sekali(bilah(n(x), 0.3, 2.6, 2), 0.2, i * 0.06));
/** Langit pecah menjadi prisma. */
export const pecah = () => {
  sekali([gendang(66, 0.8, 0.6), angin(5200, 0.5, 0.5, 'highpass')], 0.24);
  for (let i = 0; i < 22; i++) sekali(bilah(n(12 + ((i * 5) % 14)) * (1 + (i % 3) * 0.004), 0.16, 0.5 + (i % 4) * 0.2), 0.14, 0.02 + i * 0.045);
};
export const denting = (i = 0) => sekali(bilah(n(9 + i), 0.38, 1.5, 3), 0.24);
export const lesat = () => { sekali(angin(3600, 0.22, 0.5, 'bandpass', 0.06), 0.16); sekali(bilah(n(14), 0.2, 1.2, 3), 0.2, 0.08); };
export const tangkap = () => [7, 9, 11, 14].forEach((x, i) => sekali(bilah(n(x), 0.32, 1.3, 2), 0.22, i * 0.06));
export const dengking = () => { sekali(tiup(690, 0.16, 0.12), 0.22); sekali(tiup(920, 0.16, 0.2), 0.22, 0.13); };
export const kotak = () => { sekali([gendang(140, 0.6, 0.14), angin(1200, 0.3, 0.12)], 0.3); suara.mekar(); };
