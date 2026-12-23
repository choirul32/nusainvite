import { dentum, desis, siapkanBunyi } from '../popup-jawa/bunyi';

/* Suara Poster Tur (Web Audio, tanpa berkas). Musik band pelan (A, E, F#m, D, 84 bpm) hanya dipakai bila
   undangan tidak punya musik sendiri. Konteks audio dan tombol bisu milik mesin Pop-up Jawa. */

const KETUK = 60 / 84;
const AKOR = [[220, 277.18, 329.63], [164.81, 207.65, 246.94], [185, 220, 277.18], [146.83, 185, 220]];

let keluar: GainNode | null = null;
let penjadwal: ReturnType<typeof setInterval> | null = null;
let kapan = 0;
let ke = 0;

function nada(c: AudioContext, tujuan: AudioNode, tipe: OscillatorType, frek: number, t: number, lama: number, vol: number, naik: number): void {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = tipe;
  o.frequency.value = frek;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + naik);
  g.gain.linearRampToValueAtTime(0, t + lama);
  o.connect(g).connect(tujuan);
  o.start(t);
  o.stop(t + lama + 0.05);
}

function birama(c: AudioContext, tujuan: AudioNode, t: number, akor: number[]): void {
  for (const f of akor) {
    nada(c, tujuan, 'triangle', f, t, KETUK * 4.1, 0.05, 0.4);
    nada(c, tujuan, 'sine', f * 2, t, KETUK * 4.1, 0.03, 0.4);
  }
  /* Petikan gitar bersih di atas akor. */
  for (let i = 0; i < 8; i++) nada(c, tujuan, 'triangle', akor[[0, 2, 1, 2][i % 4]] * 2, t + (i * KETUK) / 2, 0.5, 0.045, 0.008);
  nada(c, tujuan, 'sine', akor[0] / 2, t, KETUK * 3.9, 0.14, 0.03);
  for (const i of [0, 2]) {
    const o = c.createOscillator();
    const g = c.createGain();
    const b = t + i * KETUK;
    o.frequency.setValueAtTime(110, b);
    o.frequency.exponentialRampToValueAtTime(42, b + 0.14);
    g.gain.setValueAtTime(0.3, b);
    g.gain.exponentialRampToValueAtTime(0.001, b + 0.22);
    o.connect(g).connect(tujuan);
    o.start(b);
    o.stop(b + 0.25);
  }
}

export function musikTur(nyala: boolean): void {
  if (penjadwal) { clearInterval(penjadwal); penjadwal = null; }
  if (!nyala && !keluar) return;
  const c = siapkanBunyi();
  if (!c) return;
  if (!keluar) { keluar = c.createGain(); keluar.gain.value = 0; keluar.connect(c.destination); }
  const k = keluar;
  k.gain.setTargetAtTime(nyala ? 0.7 : 0, c.currentTime, nyala ? 0.4 : 0.1);
  if (!nyala) return;
  kapan = Math.max(kapan, c.currentTime + 0.2);
  const jadwal = () => {
    while (kapan < c.currentTime + 1) {
      birama(c, k, kapan, AKOR[ke++ % 4]);
      kapan += KETUK * 4;
    }
  };
  jadwal();
  penjadwal = setInterval(jadwal, 300);
}

let gesekAkhir = 0;
/** Karet rakel bergesek di kain; dipanggil berulang selama ditarik. */
export function suaraGesek(): void {
  const t = performance.now();
  if (t - gesekAkhir < 80) return;
  gesekAkhir = t;
  desis(0.2, 1100, 0.16, 'bandpass', 0.7);
}

/** Bingkai sablon diangkat dari kertas. */
export function suaraAngkat(): void {
  dentum(150, 0.16, 0.45);
  desis(0.12, 2600, 0.2, 'highpass', 0.5);
}

export function suaraTempel(): void {
  dentum(240, 0.09, 0.4);
  desis(0.07, 3200, 0.3);
}
