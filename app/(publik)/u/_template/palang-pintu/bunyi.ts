import { angin, bilah, gendang, mainkan, sekali, tangga, type Alat, type Nada } from '../adat/bunyi';

/* Suara Palang Pintu: rebana, gambang, tiupan tanjidor, dan petasan (gubahan sendiri). */
const nada = tangga(294, [0, 200, 400, 700, 900]);

/** Tiupan kuningan: gelombang gergaji disaring. */
const tanjidor = (f: number, vol = 0.12, dur = 0.3): Alat => (ctx, ke, t) => {
  const g = ctx.createGain();
  const p = ctx.createBiquadFilter();
  p.type = 'lowpass'; p.Q.value = 1;
  p.frequency.setValueAtTime(f * 1.5, t);
  p.frequency.linearRampToValueAtTime(f * 5, t + 0.05);
  p.frequency.linearRampToValueAtTime(f * 2.4, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.03);
  g.gain.setValueAtTime(vol * 0.8, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0, t + dur);
  p.connect(g); g.connect(ke);
  for (const geser of [-2, 2]) {
    const o = ctx.createOscillator();
    o.type = 'sawtooth'; o.frequency.value = f + geser;
    o.connect(p); o.start(t); o.stop(t + dur + 0.02);
  }
};
const dor = (vol = 0.9): Alat[] => [angin(700 + Math.random() * 900, vol, 0.13, 'bandpass', 0.002), gendang(150 + Math.random() * 60, vol * 0.8, 0.12)];

export const bunyiDor = (tunda = 0) => sekali(dor(), 0.26, tunda);
export const bunyiRebana = (i = 0) => sekali([gendang(i % 2 ? 210 : 130, 0.8), angin(3200, 0.12, 0.08)], 0.26);

/** `petasan` = detik mulai dan selesai rentetan. */
export function laguBuka(petasan: [number, number]): boolean {
  const n: Nada[] = [];
  for (let t = petasan[0]; t < petasan[1]; t += 0.055 + Math.random() * 0.045) for (const a of dor(0.5 + Math.random() * 0.4)) n.push([t, a]);
  const mulai = petasan[1] - 0.2;
  const irama = [0, 3, 6, 8, 11, 14];
  for (let bar = 0; bar < 2; bar++) for (const k of irama) n.push([mulai + bar * 1.6 + k * 0.1, gendang(k % 8 === 0 ? 110 : 190, 0.6)]);
  const lagu: [number, number, number][] = [[0, 3, 0.3], [0.3, 4, 0.2], [0.5, 5, 0.3], [0.8, 4, 0.3], [1.1, 3, 0.4], [1.6, 2, 0.3], [1.9, 3, 0.2], [2.1, 4, 0.3], [2.4, 2, 0.3], [2.7, 0, 0.6]];
  for (const [t, x, d] of lagu) { n.push([mulai + t, tanjidor(nada(x), 0.13, d)]); n.push([mulai + t, tanjidor(nada(x - 5), 0.09, d)]); n.push([mulai + t + 0.1, bilah(nada(x + 5), 0.16, 0.25)]); }
  n.sort((a, b) => a[0] - b[0]);
  return mainkan(n, 0.26, 3.4);
}

export function laguArak(): void {
  ([[0, 0], [0.18, 2], [0.36, 3], [0.6, 4], [0.84, 3], [1.02, 5]] as const).forEach(([t, x]) => { sekali(tanjidor(nada(x), 0.13, 0.24), 0.2, t); sekali(gendang(140, 0.6), 0.2, t); });
}
export const bunyiJendela = () => sekali([gendang(240, 0.5, 0.09), angin(1400, 0.3, 0.12)], 0.22);
