import { dentum, desis, siapkanBunyi } from '../popup-jawa/bunyi';

/* Suara Sampul Majalah (Web Audio, tanpa berkas): kertas, plastik, dan piano elektrik santai yang hanya
   dipakai bila undangan tidak punya musik sendiri. Konteks audio dan tombol bisu milik mesin Pop-up Jawa. */

const KETUK = 60 / 84;
/* Fmaj7, Em7, Dm9, Cmaj7: [bas, akor], lalu lagu [ketukan, nada MIDI] per dua birama. */
const AKOR: [number, number[]][] = [[41, [57, 60, 64]], [40, [55, 59, 62]], [38, [53, 60, 64]], [36, [55, 59, 64]]];
const LAGU: [number, number][][] = [[[0, 72], [1.5, 76], [3, 74]], [[0.5, 71], [2, 67]], [[0, 69], [1.5, 72], [3, 76]], [[1, 74], [2.5, 71]]];

let keluar: GainNode | null = null;
let penjadwal: ReturnType<typeof setInterval> | null = null;
let kapan = 0;
let ke = 0;

function nada(c: AudioContext, tujuan: AudioNode, midi: number, t: number, lama: number, vol: number): void {
  const f = 440 * 2 ** ((midi - 69) / 12);
  for (const [kali, kuat, luruh] of [[1, 1, 1], [2, 0.18, 0.6], [7, 0.05, 0.16]]) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = f * kali;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * kuat, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0004, t + lama * luruh);
    o.connect(g).connect(tujuan);
    o.start(t);
    o.stop(t + lama + 0.05);
  }
}

export function musikMajalah(nyala: boolean): void {
  if (penjadwal) { clearInterval(penjadwal); penjadwal = null; }
  if (!nyala && !keluar) return;
  const c = siapkanBunyi();
  if (!c) return;
  if (!keluar) { keluar = c.createGain(); keluar.gain.value = 0; keluar.connect(c.destination); }
  const k = keluar;
  k.gain.setTargetAtTime(nyala ? 0.7 : 0, c.currentTime, nyala ? 0.5 : 0.1);
  if (!nyala) return;
  kapan = Math.max(kapan, c.currentTime + 0.2);
  const jadwal = () => {
    while (kapan < c.currentTime + 1) {
      const i = ke++ % AKOR.length;
      const [bas, akor] = AKOR[i];
      nada(c, k, bas, kapan, 2.6, 0.2);
      nada(c, k, bas + 7, kapan + KETUK * 2.5, 1.2, 0.1);
      for (const t of [0.5, 2]) akor.forEach((n, j) => nada(c, k, n, kapan + KETUK * t + j * 0.012, 1.8, 0.055));
      for (const [q, n] of LAGU[i]) nada(c, k, n, kapan + q * KETUK, 1.9, 0.09);
      kapan += KETUK * 4;
    }
  };
  jadwal();
  penjadwal = setInterval(jadwal, 300);
}

export function suaraBalik(): void {
  desis(0.34, 1700, 0.3, 'bandpass', 0.6);
  setTimeout(() => desis(0.16, 3600, 0.2), 130);
  setTimeout(() => desis(0.09, 900, 0.22, 'lowpass'), 330);
}

/** Satu keresek plastik; dipanggil berulang selama pita ditarik. */
export function suaraKeresek(): void { desis(0.045, 3800 + Math.random() * 3200, 0.16 + Math.random() * 0.14, 'highpass', 0.4); }

export function suaraLepas(): void {
  for (let i = 0; i < 9; i++) setTimeout(suaraKeresek, i * 38 + Math.random() * 24);
  desis(0.4, 2600, 0.28);
}

export function suaraCap(): void { dentum(120, 0.16, 0.5); desis(0.05, 1400, 0.25, 'lowpass'); }

export function suaraBenar(): void { dentum(660, 0.12, 0.2); setTimeout(() => dentum(990, 0.2, 0.2), 90); }
