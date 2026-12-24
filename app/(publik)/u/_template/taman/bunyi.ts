import { bilah, mainkan, petik, sekali, tangga, tiup, type Alat, type Nada } from '../adat/bunyi';

/* Suara seri taman: satu pabrik, tiap taman memberi tangga nada, warna bunyi, dan melodinya sendiri. */
export type OpsiSuara = { dasar: number; sen: number[]; /** Bunyi pokok. */ alat: 'bilah' | 'petik'; melodi: number[]; iring: number[]; /** Detik antar nada. */ tempo: number };

export function suaraTaman({ dasar, sen, alat, melodi, iring, tempo }: OpsiSuara) {
  const nada = tangga(dasar, sen);
  const main = (f: number, vol: number, dur: number): Alat => (alat === 'bilah' ? bilah(f, vol, dur, 2) : petik(f, vol, dur));
  return {
    nada,
    /** Satu nada naik tiap langkah: bunga tumbuh, gestur maju. */
    tumbuh: (i: number) => sekali(main(nada((i * 2) % 9 + 2), 0.34, 1.1), 0.2),
    langkah: (i: number) => sekali(main(nada(i + 1), 0.36, 1.3), 0.24),
    /** Untaian cepat saat sesuatu mekar. */
    mekar: () => [0, 2, 4, 5, 7, 9].forEach((x, i) => sekali(main(nada(x + 2), 0.32, 1.6), 0.22, i * 0.075)),
    desir: (f = 900) => sekali(tiup(f, 0.05, 0.4), 0.1),
    laguBuka(): boolean {
      const n: Nada[] = [];
      melodi.forEach((x, i) => { if (x > -90) n.push([0.15 + i * tempo, main(nada(x), Math.min(0.42, 0.2 + i * 0.03), 1.8)]); });
      iring.forEach((x, i) => n.push([0.15 + i * tempo * 4, bilah(nada(x), 0.4, 3.4, 2)], [0.2 + i * tempo * 4, petik(nada(x + sen.length), 0.24, 2)]));
      n.sort((a, b) => a[0] - b[0]);
      return mainkan(n, 0.24, 3);
    },
  };
}
