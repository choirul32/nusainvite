import { bilah, sekali } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Taman Wijayakusuma: denting kotak musik bertangga lidia, gubahan sendiri. */
export const suara = suaraTaman({ dasar: 370, sen: [0, 200, 400, 600, 700, 900, 1100], alat: 'bilah', tempo: 0.22, iring: [-7, -5, -3, -7], melodi: [0, 4, 7, 9, 11, -99, 9, 7, 8, 11, 14, -99, 11, 9, 7, 8, 11, 14] });
export const denting = (i: number) => sekali(bilah(suara.nada(5 + ((i * 3) % 10)), 0.18, 1, 2), 0.15);
