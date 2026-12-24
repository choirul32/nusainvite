import { angin, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Rimba Anggrek: bilah berongga bertangga minor lembut, gemerisik daun, dan kicau; gubahan sendiri. */
export const suara = suaraTaman({ dasar: 247, sen: [0, 300, 500, 700, 1000], alat: 'bilah', tempo: 0.2, iring: [-5, -4, -2, -5], melodi: [0, 2, 4, 5, 7, -99, 5, 7, 9, 7, -99, 4, 5, 7, 10, 9, 12] });
export const gemerisik = (kuat = 1) => [0, 0.09, 0.19].forEach((t, i) => sekali(angin(2300 + i * 700, 0.09 * kuat, 0.34, 'bandpass', 0.05), 0.16, t));
export const kicau = () => [[2700, 0], [3300, 0.1], [2900, 0.19], [3500, 0.3]].forEach(([f, t]) => sekali(tiup(f, 0.1, 0.11), 0.1, t));
