import { angin, bilah, gendang, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';
import type { KodeHewan } from './aset';

/* Suara Permadani Bunga: kecapi bertangga nada dorian, gubahan sendiri, dan bunyi alat tenun kayu. */
export const suara = suaraTaman({ dasar: 293.7, sen: [0, 200, 300, 500, 700, 900, 1000], alat: 'petik', tempo: 0.23, iring: [-7, -3, -5, -4, -7], melodi: [7, 9, 11, 9, 8, 7, 6, 7, -99, 11, 13, 14, 13, 11, 9, 11, -99, 9, 8, 7] });
const n = suara.nada;

/** Teropong kayu meluncur lalu beradu di tepi. */
export const luncur = (i = 0) => { sekali(angin(1500 + (i % 3) * 260, 0.14, 0.16, 'bandpass', 0.03), 0.24); sekali([gendang(430 + (i % 2) * 60, 0.32, 0.05), angin(2600, 0.2, 0.03)], 0.24, 0.12); };
/** Sisir memadatkan benang. */
export const hentak = (i = 0) => { sekali([gendang(128 + (i % 3) * 9, 0.7, 0.13), angin(900, 0.24, 0.06)], 0.3); };
export const petik = (i = 0) => suara.tumbuh(i);
export const denting = (i = 0) => [0, 2, 4, 6].forEach((x, k) => sekali(bilah(n(x + 7 + i), 0.24, 1.3, 2), 0.18, k * 0.07));
/** Kain dikibaskan. */
export const kibas = () => sekali([angin(620, 0.42, 0.5, 'bandpass', 0.12), angin(240, 0.4, 0.4, 'lowpass', 0.08)], 0.34);

const SAPA: Record<KodeHewan, [number, number, number][]> = {
  kelinci: [[980, 0.06, 0], [1240, 0.07, 0.1]], landak: [[640, 0.05, 0], [700, 0.05, 0.08], [760, 0.06, 0.16]], rusa: [[420, 0.16, 0], [520, 0.2, 0.17]],
  rubah: [[560, 0.09, 0], [840, 0.12, 0.11]], robin: [[1700, 0.06, 0], [2100, 0.05, 0.08], [1850, 0.06, 0.15], [2350, 0.09, 0.23]], kuau: [[880, 0.12, 0], [1180, 0.2, 0.14]],
};
/** Sapaan lembut tiap hewan. */
export const sapa = (h: KodeHewan) => SAPA[h].forEach(([f, d, t]) => sekali(tiup(f, 0.14, d), 0.26, t));
