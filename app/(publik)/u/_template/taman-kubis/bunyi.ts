import { angin, gendang, petik, sekali, tiup } from '../adat/bunyi';
import { suaraTaman } from '../taman/bunyi';

/* Suara Taman Seribu Sudut: gitar petik bertangga mayor pentatonik, gubahan sendiri, dan sapuan kuas kering. */
export const suara = suaraTaman({
  dasar: 196, sen: [0, 200, 400, 700, 900], alat: 'petik', tempo: 0.2,
  iring: [-5, -2, -3, -5, -4], melodi: [5, 7, 8, 10, -99, 9, 8, 7, 9, -99, 10, 12, 11, 10, 12, -99, 14, 13, 15],
});
const n = suara.nada;

/** Bidang bergeser di atas kanvas. */
export const sapu = (i = 0) => sekali([angin(1900 + (i % 4) * 320, 0.13, 0.16, 'bandpass', 0.03), petik(n(4 + (i % 7)), 0.16, 0.9)], 0.22);
/** Satu bidang mengunci di tempatnya. */
export const letak = (i = 0) => sekali([petik(n(5 + (i % 8)), 0.3, 1.4), gendang(210, 0.2, 0.05)], 0.24);
/** Banyak bidang menyusun diri sekaligus. */
export const susun = () => { for (let i = 0; i < 10; i++) sekali([angin(1400 + i * 160, 0.1, 0.14, 'bandpass', 0.02), petik(n(3 + i), 0.2, 1.1)], 0.2, i * 0.07); };
export const jadi = () => { [0, 2, 4, 5, 7, 9].forEach((x, i) => sekali(petik(n(x + 3), 0.32, 2.2), 0.24, i * 0.05)); sekali(tiup(n(10), 0.05, 1.4), 0.2, 0.2); };
export const tik = (i = 0) => sekali([petik(n(8 + (i % 5)), 0.26, 0.9), gendang(300, 0.14, 0.04)], 0.24);
