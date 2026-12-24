import { bilah, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Telaga Teratai: bilah lembut bertangga lapang dan tetes air, gubahan sendiri. */
export const suara = suaraTaman({ dasar: 294, sen: [0, 200, 500, 700, 900], alat: 'bilah', tempo: 0.24, iring: [-5, -4, -2, -5], melodi: [0, 3, 5, 7, -99, 5, 7, 8, 10, -99, 8, 7, 5, 7, 10, 12] });
export const tetes = (i = 0) => sekali([tiup(620 + (i % 5) * 110, 0.12, 0.14), bilah(suara.nada(4 + (i % 6)), 0.16, 0.9, 3)], 0.17);
