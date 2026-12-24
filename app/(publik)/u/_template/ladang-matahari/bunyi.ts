import { angin, sekali } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Ladang Matahari: petikan riang bertangga mayor pentatonik, gubahan sendiri. */
export const suara = suaraTaman({ dasar: 330, sen: [0, 200, 400, 700, 900], alat: 'petik', tempo: 0.16, iring: [-5, -2, -3, -5, -2], melodi: [0, 2, 3, 5, -99, 5, 7, 5, 3, 5, -99, 7, 8, 10, 8, 7, 5, 7, 8, 10, 12] });
export const tiupan = () => sekali(angin(700, 0.12, 1.1, 'bandpass', 0.25), 0.2);
