import { bilah, gendang, mainkan, sekali, tangga, tiup, type Nada } from '../adat/bunyi';

/* Suara Suntiang: talempong yang saling mengisi, gandang, dan saluang (gubahan sendiri). */
const nada = tangga(330, [0, 200, 400, 500, 700]);

/** Satu denting tiap bunga tertanam; baris luar lebih tinggi. */
let lalu = 0;
export function bunyiTanam(baris: number): void {
  const kini = performance.now();
  if (kini - lalu < 55) return;
  lalu = kini;
  sekali(bilah(nada(baris + Math.floor(Math.random() * 3)), 0.3, 0.7), 0.2);
}

export function laguBuka(): boolean {
  const n: Nada[] = [[0, bilah(82, 0.8, 4)], [0, gendang(92, 0.9, 0.4)]];
  const satu = [2, 0, 1, 2, 4, 2, 1, 0];
  const dua = [4, 3, 2, 4, 3, 1, 2, 4];
  for (let i = 0; i < 26; i++) {
    const t = 0.2 + i * 0.15;
    n.push([t, bilah(nada((i % 2 ? dua : satu)[(i >> 1) % 8] + 2), i % 4 === 0 ? 0.42 : 0.28, 0.5)]);
    if (i % 4 === 0) n.push([t, gendang(i % 8 ? 150 : 98, 0.6)]);
    if (i % 8 === 6) n.push([t + 0.075, gendang(180, 0.4)]);
  }
  for (const [t, x, d] of [[1.1, 4, 0.7], [1.8, 5, 0.35], [2.15, 4, 0.35], [2.5, 2, 1.2]] as const) n.push([t, tiup(nada(x), 0.13, d)]);
  n.sort((a, b) => a[0] - b[0]);
  return mainkan(n, 0.25, 2.8);
}

export const gemerincing = () => [0, 1, 2, 3].forEach((i) => sekali(bilah(1700 + i * 430 + Math.random() * 200, 0.14, 0.4), 0.14, i * 0.05));
export const bunyiPiring = (i: number) => sekali(bilah(nada(i + 5), 0.22, 0.6), 0.16);
export const bunyiSirih = (i: number) => sekali([bilah(nada(i % 7), 0.3, 0.8), gendang(140, 0.2)], 0.2);
export const bunyiHadir = () => [0, 2, 4, 5, 7, 9].forEach((x, i) => sekali(bilah(nada(x), 0.36, 1.3), 0.24, i * 0.1));
