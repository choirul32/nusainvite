import { angin, bilah, gendang, mainkan, petik, sekali, tangga, tiup, type Nada } from '../adat/bunyi';

/* Suara Payung Geulis: petikan kacapi dan suling dalam laras degung (gubahan sendiri), gemerincing sawer. */
const degung = tangga(196, [0, 400, 500, 700, 1100]);

/** Satu petikan tiap rusuk payung lewat; makin mekar makin tinggi. */
export function bunyiRusuk(ke: number, mekar: number): void {
  sekali(petik(degung(Math.floor(mekar * 9) + (ke % 3)), 0.42, 1.3), 0.3);
}

export function laguBuka(): void {
  const nada: Nada[] = [[0, angin(900, 0.5, 0.9, 'bandpass', 0.18)], [0, bilah(98, 0.7, 4)]];
  const kacapi = [0, 5, 7, 9, 10, 9, 7, 5];
  for (let i = 0; i < 26; i++) {
    const t = 0.15 + i * 0.19;
    nada.push([t, petik(degung(kacapi[i % 8]), i % 4 === 0 ? 0.55 : 0.34, 1.6)]);
    if (i % 8 === 0) nada.push([t, petik(degung(-5), 0.5, 1.6)]);
    if (i % 4 === 2) nada.push([t, gendang(i % 8 === 2 ? 150 : 105, 0.35)]);
  }
  const suling: [number, number, number][] = [[0.9, 10, 0.7], [1.6, 12, 0.35], [1.95, 11, 0.35], [2.3, 10, 0.9], [3.3, 9, 0.35], [3.65, 10, 1.4]];
  for (const [t, n, d] of suling) nada.push([t, tiup(degung(n), 0.17, d)]);
  nada.sort((a, b) => a[0] - b[0]);
  mainkan(nada, 0.26, 2.6);
}

export function bunyiKoin(tunda = 0): void {
  const f = 2100 + Math.random() * 900;
  sekali([bilah(f, 0.22, 0.35), bilah(f * 1.51, 0.12, 0.25)], 0.16, tunda);
}

export function bunyiKertas(): void {
  sekali(angin(2400, 0.5, 0.28, 'bandpass', 0.03), 0.2);
}

export function bunyiMekar(): void {
  [0, 2, 3, 5, 7, 8].forEach((n, i) => sekali(petik(degung(n + 3), 0.45, 1.6), 0.28, i * 0.11));
}

export const bunyiPetik = (n: number) => sekali(petik(degung(n), 0.4, 1.2), 0.24);
