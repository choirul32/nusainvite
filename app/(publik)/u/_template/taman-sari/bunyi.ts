import { dentum, desis, siapkanBunyi } from '../popup-jawa/bunyi';

/* Suara taman (Web Audio, tanpa berkas): gemericik air, ditambah petikan siter laras pelog bila
   undangan tidak punya musik sendiri. Konteks audio dan tombol bisu milik mesin Pop-up Jawa. */

const PELOG = [0, 120, 270, 540, 670, 785, 950, 1200];
const LAGU = [4, 5, 7, 5, 4, 3, 1, 0, 1, 3, 4, 3, 1, 0, 1, 4];
const KETUK = 0.96;

let keluar: GainNode | null = null;
let penjadwal: ReturnType<typeof setInterval> | null = null;
let kapan = 0;
let ke = 0;

function petik(c: AudioContext, sen: number, t: number, vol: number): void {
  if (!keluar) return;
  for (const [m, a] of [[1, 1], [2, 0.35], [3.01, 0.12]]) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'triangle';
    o.frequency.value = 294 * 2 ** (sen / 1200) * m;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * a, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6 / m);
    o.connect(g).connect(keluar);
    o.start(t);
    o.stop(t + 2.8);
  }
}

function pasangAir(c: AudioContext): GainNode {
  const g = c.createGain();
  g.gain.value = 0;
  g.connect(c.destination);
  const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate);
  const x = b.getChannelData(0);
  let v = 0;
  for (let i = 0; i < x.length; i++) {
    v = v * 0.96 + (Math.random() * 2 - 1) * 0.04;
    x[i] = v * 3 * (1 - Math.abs((i / x.length) * 2 - 1) * 0.3);
  }
  const n = c.createBufferSource();
  const f = c.createBiquadFilter();
  const vol = c.createGain();
  n.buffer = b;
  n.loop = true;
  f.type = 'bandpass';
  f.frequency.value = 900;
  f.Q.value = 0.6;
  vol.gain.value = 0.16;
  n.connect(f).connect(vol).connect(g);
  n.start();
  return g;
}

export function suaraTaman(nyala: boolean, siter: boolean): void {
  if (penjadwal) { clearInterval(penjadwal); penjadwal = null; }
  if (!nyala && !keluar) return;
  const c = siapkanBunyi();
  if (!c) return;
  keluar ??= pasangAir(c);
  keluar.gain.setTargetAtTime(nyala ? (siter ? 0.6 : 0.3) : 0, c.currentTime, nyala ? 0.5 : 0.1);
  if (!nyala || !siter) return;
  kapan = Math.max(kapan, c.currentTime + 0.6);
  const jadwal = () => {
    while (kapan < c.currentTime + 0.8) {
      const sen = PELOG[LAGU[ke % 16]];
      petik(c, sen, kapan, 0.11);
      if (ke % 2) petik(c, sen + 1200, kapan + KETUK / 2, 0.03);
      if (ke % 4 === 0) petik(c, sen - 1200, kapan, 0.12);
      kapan += KETUK;
      ke++;
    }
  };
  jadwal();
  penjadwal = setInterval(jadwal, 300);
}

/** Korek dinyalakan, lalu lilin diletakkan di air. */
export function suaraLilin(): void {
  desis(0.35, 3200, 0.16);
  setTimeout(() => { dentum(620, 0.16, 0.2); desis(0.4, 700, 0.12, 'lowpass'); }, 350);
}
