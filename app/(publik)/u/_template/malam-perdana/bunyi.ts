import { angin, bilah, gendang, sekali, tiup, type Alat } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Malam Perdana: terompet dan lonceng orkestra bioskop, gubahan sendiri, dan bunyi benda di gedungnya. */
export const suara = suaraTaman({
  dasar: 233, sen: [0, 200, 400, 500, 700, 900, 1000], alat: 'bilah', tempo: 0.17,
  iring: [-7, -4, -3, -7, -5], melodi: [0, 4, 7, 4, 9, 7, 4, 5, -99, 7, 9, 11, 9, 7, 11, 14, -99, 14],
});
const n = suara.nada;
const terompet = (x: number, vol: number, dur: number): Alat[] => [tiup(n(x), vol, dur), tiup(n(x) * 2, vol * 0.42, dur), tiup(n(x) * 3, vol * 0.2, dur)];

export const robek = (i: number) => sekali([angin(2600 + (i % 4) * 500, 0.5, 0.05), angin(900, 0.25, 0.04)], 0.22);
export const lepas = () => sekali([angin(1800, 0.6, 0.18, 'bandpass', 0.02), gendang(180, 0.4, 0.1)], 0.3);
export const tirai = () => { sekali(angin(420, 0.6, 1.5, 'lowpass', 0.4), 0.3); [0, 0.12, 0.24, 0.36, 0.48, 0.6].forEach((t) => sekali(gendang(96, 0.5, 0.1), 0.22, t)); };
/** Hitungan 3, 2, 1. */
export const hitung = (sisa: number) => sekali([bilah(n(sisa === 1 ? 14 : 7), 0.4, 0.7), gendang(110, 0.7, 0.18)], 0.3);
export const kibas = (i: number) => sekali([gendang(74, 0.9, 0.34), angin(700 + i * 160, 0.5, 0.3, 'bandpass', 0.04), ...terompet([0, 4, 7, 9, 14][i % 5], 0.12, 0.5)], 0.32);
export const fanfar = () => [0, 0, 4, 7, 11, 14].forEach((x, i) => sekali(terompet(x, 0.15, i === 5 ? 1 : 0.16), 0.26, i * 0.13));
export const klak = () => sekali([angin(3200, 0.9, 0.05), gendang(320, 0.9, 0.07)], 0.42);
export const letup = () => sekali([gendang(420 + Math.random() * 260, 0.5, 0.05), angin(2400, 0.4, 0.03)], 0.16);
export const kucur = () => [0, 0.07, 0.13, 0.2, 0.28, 0.35, 0.45, 0.56].forEach((t) => sekali([angin(1500, 0.4, 0.05), gendang(260, 0.3, 0.04)], 0.2, t));
export const jeglek = () => sekali([gendang(130, 0.9, 0.12), angin(1200, 0.5, 0.06), bilah(520, 0.1, 0.3)], 0.36);
export const dengung = () => { for (let i = 0; i < 16; i++) sekali(angin(2100, 0.14, 0.03), 0.14, 0.1 + i * 0.07); };
export const kertas = () => sekali([angin(3000, 0.3, 0.08), angin(1500, 0.2, 0.12)], 0.18);
export const ding = (i = 0) => sekali(bilah(n(9 + i), 0.42, 1.4, 2), 0.24);
export const kursi = () => sekali([gendang(120, 0.6, 0.12), angin(500, 0.3, 0.1, 'lowpass')], 0.3);
export const peluit = () => { sekali(tiup(880, 0.16, 0.14), 0.22); sekali(tiup(1175, 0.18, 0.3), 0.22, 0.16); };
export const meong = () => { sekali(tiup(520, 0.2, 0.16), 0.26); sekali([tiup(760, 0.2, 0.5), angin(1300, 0.2, 0.4)], 0.26, 0.12); };
