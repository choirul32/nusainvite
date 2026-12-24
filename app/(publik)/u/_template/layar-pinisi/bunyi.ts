import { angin, bilah, gendang, mainkan, petik, sekali, tangga, tiup, type Nada } from '../adat/bunyi';

/* Suara Layar Pinisi: debur dan angin, petikan kecapi, dan gendang (gubahan sendiri). */
const nada = tangga(220, [0, 200, 400, 700, 900]);

export const bunyiLayar = (i: number) => sekali([angin(520 + i * 70, 0.7, 0.5, 'bandpass', 0.12), petik(nada(i + 2), 0.5, 1.4), petik(nada(i - 3), 0.35, 1.4)], 0.28);
export const bunyiTali = () => sekali(angin(1900, 0.18, 0.09, 'bandpass', 0.01), 0.16);

export function laguBuka(): boolean {
  const n: Nada[] = [[0, angin(420, 0.9, 2.6, 'lowpass', 0.8)], [0, bilah(73, 0.6, 4)], [2.2, angin(380, 0.8, 2.4, 'lowpass', 0.9)]];
  const pola = [0, 2, 4, 5, 7, 5, 4, 2];
  for (let i = 0; i < 24; i++) {
    const t = 0.1 + i * 0.165;
    n.push([t, petik(nada(pola[i % 8] + (i >= 16 ? 2 : 0)), i % 4 === 0 ? 0.55 : 0.36, 1.5)]);
    if (i % 8 === 0) n.push([t, gendang(100, 0.6)]);
    if (i % 8 === 3 || i % 8 === 6) n.push([t, gendang(165, 0.4)]);
  }
  for (const [t, x, d] of [[0.8, 7, 0.6], [1.4, 9, 0.5], [1.9, 8, 0.4], [2.3, 7, 0.9], [3.2, 5, 1]] as const) n.push([t, tiup(nada(x), 0.13, d)]);
  n.sort((a, b) => a[0] - b[0]);
  return mainkan(n, 0.26, 2.7);
}

export const bunyiKibar = (i = 0) => sekali([angin(900, 0.4, 0.25, 'bandpass', 0.05), petik(nada(i + 4), 0.4, 1.1)], 0.24);
export const bunyiHadir = () => [0, 2, 4, 5, 7, 9].forEach((x, i) => sekali(petik(nada(x), 0.5, 1.6), 0.28, i * 0.12));
