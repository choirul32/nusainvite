import { angin, bilah, gendang, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Pasar Malam Bunga: orgel komidi putar bertangga mayor, gubahan sendiri, dan bunyi tiap wahana. */
export const suara = suaraTaman({
  dasar: 392, sen: [0, 200, 400, 500, 700, 900, 1100], alat: 'bilah', tempo: 0.19,
  iring: [-7, -3, -4, -7, -5], melodi: [4, 2, 4, 7, 4, 7, 9, 7, 9, 11, -99, 11, 12, 11, 9, 11, 14, -99, 14],
});
const n = suara.nada;

/** Tuas gardu beradu di dasar, lalu listrik mengalir. */
export const klik = () => sekali([gendang(90, 1, 0.16), angin(2600, 0.5, 0.07), bilah(170, 0.3, 0.5)], 0.5);
export const dengung = () => sekali([angin(180, 0.7, 1.8, 'lowpass', 0.5), tiup(98, 0.1, 1.8)], 0.3);
export const luncur = () => sekali(angin(1500, 0.16, 0.7, 'bandpass', 0.4), 0.16);
export const pecah = () => { sekali([gendang(74, 0.8, 0.5), angin(500, 0.5, 0.7, 'lowpass')], 0.2); [0.1, 0.17, 0.28, 0.36, 0.5].forEach((t) => sekali(angin(5200, 0.3, 0.05), 0.12, t)); };
export const ringkik = () => [9, 11, 10, 8, 6, 4].forEach((x, i) => sekali(tiup(n(x), 0.16, 0.12), 0.2, i * 0.075));
export const terompet = () => [0, 2, 4, 7, 4, 7].forEach((x, i) => sekali([tiup(n(x), 0.2, i === 5 ? 0.7 : 0.16), tiup(n(x) * 2, 0.07, i === 5 ? 0.7 : 0.16)], 0.26, i * 0.14));
export const kejutan = () => [0, 2, 4, 6, 8, 11].forEach((x, i) => sekali(bilah(n(x + 3), 0.3, 1.2, 2), 0.2, i * 0.05));
export const meong = () => { sekali(tiup(560, 0.18, 0.2), 0.24); sekali(tiup(470, 0.16, 0.34), 0.24, 0.17); };
export const uhu = () => { sekali(tiup(330, 0.24, 0.22), 0.28); sekali(tiup(294, 0.24, 0.55), 0.28, 0.34); };
export const kwek = () => [0, 0.13].forEach((t) => sekali([angin(900, 0.7, 0.09), tiup(420, 0.12, 0.1)], 0.24, t));
export const ding = (i = 0) => sekali(bilah(n(9 + i), 0.5, 1.6, 3), 0.26);
export const tumpul = () => sekali([gendang(150, 0.6, 0.12), angin(700, 0.3, 0.1)], 0.3);
export const derek = (naik: boolean) => [0, 1, 2, 3].forEach((i) => sekali(tiup(180 + (naik ? i : 3 - i) * 26, 0.12, 0.16), 0.2, i * 0.15));
