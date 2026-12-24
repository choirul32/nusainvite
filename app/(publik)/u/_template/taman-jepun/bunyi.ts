import { bilah, mainkan, sekali, tangga, tiup, type Nada } from '../adat/bunyi';

/* Suara Taman Jepun: bilah berpasangan yang sedikit sumbang (ombak khas gamelan Bali) dalam pola saling
   mengisi, gubahan sendiri; kicau jalak; tetes air. */
const nada = tangga(277, [0, 136, 277, 670, 796]);

/** Satu nada tiap kelopak bergerak selama kuncup ditahan. */
export const bunyiKuncup = (langkah: number) => sekali(bilah(nada(langkah + 2), 0.34, 1.1, 6), 0.26);

export function laguBuka(): boolean {
  const n: Nada[] = [[0, bilah(69, 0.9, 6, 2)], [0, bilah(138, 0.35, 4, 3)]];
  /* Dua bagian yang saling mengisi (kotekan) di atas nada pokok yang lambat. */
  const polos = [3, 4, 3, 5, 4, 3, 4, 5];
  const sangsih = [6, 5, 6, 7, 6, 5, 7, 6];
  for (let i = 0; i < 30; i++) {
    const t = 0.35 + i * 0.13;
    const keras = i < 6 ? 0.1 + i * 0.03 : 0.3;
    n.push([t, bilah(nada((i % 2 ? sangsih : polos)[(i >> 1) % 8] + 2), keras, 0.55, 7)]);
    if (i % 8 === 0) n.push([t, bilah(nada(polos[(i >> 3) % 8] - 3), 0.4, 2.2, 4)]);
  }
  n.push([4.3, bilah(69, 0.9, 6, 2)], [4.3, bilah(nada(3), 0.4, 3, 5)]);
  n.sort((a, b) => a[0] - b[0]);
  return mainkan(n, 0.24, 3);
}

export function kicau(tunda = 0): void {
  [[2350, 0.09, 0], [2900, 0.07, 0.11], [2500, 0.12, 0.2], [3100, 0.08, 0.36]].forEach(([f, d, t]) => sekali(tiup(f, 0.12, d + 0.06), 0.13, tunda + t));
}

export const tetes = (i = 0) => sekali([bilah(nada(6 + (i % 5)), 0.3, 0.8, 5), tiup(760 + (i % 4) * 90, 0.1, 0.12)], 0.2);
export const bunyiLontar = (i: number) => sekali(bilah(nada(i % 8), 0.26, 0.6, 5), 0.18);
export const bunyiHadir = () => [0, 1, 3, 4, 5, 8].forEach((x, i) => sekali(bilah(nada(x + 2), 0.36, 1.8, 6), 0.24, i * 0.13));
