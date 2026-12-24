import { angin } from '../adat/bunyi';
import { sekali } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Rumah Kaca Mawar: harpa petik di tangga pentatonik terang, gubahan sendiri. */
export const suara = suaraTaman({ dasar: 262, sen: [0, 200, 400, 700, 900], alat: 'petik', tempo: 0.19, iring: [-5, -3, -4, -5], melodi: [0, 2, 4, 5, 7, 5, 4, 5, 9, 7, 5, 4, 5, 7, 10, 9, 7, 9, 12] });
export const bunyiAir = () => sekali(angin(2600, 0.05, 0.5, 'highpass', 0.1), 0.12);
export const bunyiLap = () => sekali(angin(3400, 0.04, 0.16), 0.1);
