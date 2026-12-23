import { dentum, desis, siapkanBunyi } from '../popup-jawa/bunyi';

/* Suara Galeri Seni (Web Audio, tanpa berkas). Vals piano pelan (D mayor, 66 bpm) hanya dipakai bila
   undangan tidak punya musik sendiri. Konteks audio dan tombol bisu milik mesin Pop-up Jawa. */

const KETUK = 60 / 66;
/* Tiap birama: bas, tiga nada akor, lalu melodi [ketukan, nada MIDI]. */
const BIRAMA: { bas: number; akor: number[]; lagu: [number, number][] }[] = [
  { bas: 43, akor: [59, 62, 66], lagu: [[1, 78]] },
  { bas: 38, akor: [57, 61, 66], lagu: [[0, 81], [2, 79]] },
  { bas: 43, akor: [59, 62, 66], lagu: [[0, 78], [2, 73]] },
  { bas: 38, akor: [57, 61, 66], lagu: [[0, 74]] },
  { bas: 40, akor: [59, 62, 67], lagu: [[0, 71], [2, 74]] },
  { bas: 45, akor: [57, 61, 64], lagu: [[0, 76], [2, 73]] },
  { bas: 38, akor: [57, 62, 66], lagu: [[0, 69]] },
  { bas: 45, akor: [55, 61, 64], lagu: [[1, 71], [2, 73]] },
];

let keluar: GainNode | null = null;
let penjadwal: ReturnType<typeof setInterval> | null = null;
let kapan = 0;
let ke = 0;

function piano(c: AudioContext, tujuan: AudioNode, midi: number, t: number, lama: number, vol: number): void {
  const f = 440 * 2 ** ((midi - 69) / 12);
  for (const [kali, kuat] of [[1, 1], [2, 0.35], [3, 0.12], [4.02, 0.05]]) {
    const o = c.createOscillator();
    const g = c.createGain();
    o.frequency.value = f * kali;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * kuat, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0004, t + lama / Math.sqrt(kali));
    o.connect(g).connect(tujuan);
    o.start(t);
    o.stop(t + lama + 0.05);
  }
}

export function musikMuseum(nyala: boolean): void {
  if (penjadwal) { clearInterval(penjadwal); penjadwal = null; }
  if (!nyala && !keluar) return;
  const c = siapkanBunyi();
  if (!c) return;
  if (!keluar) { keluar = c.createGain(); keluar.gain.value = 0; keluar.connect(c.destination); }
  const k = keluar;
  k.gain.setTargetAtTime(nyala ? 0.8 : 0, c.currentTime, nyala ? 0.6 : 0.1);
  if (!nyala) return;
  kapan = Math.max(kapan, c.currentTime + 0.2);
  const jadwal = () => {
    while (kapan < c.currentTime + 1) {
      const b = BIRAMA[ke++ % BIRAMA.length];
      piano(c, k, b.bas, kapan, 3.4, 0.2);
      for (const n of b.akor) piano(c, k, n, kapan + KETUK, 2.4, 0.06);
      for (const [q, n] of b.lagu) piano(c, k, n, kapan + q * KETUK, 2.8, 0.13);
      kapan += KETUK * 3;
    }
  };
  jadwal();
  penjadwal = setInterval(jadwal, 300);
}

export function suaraSenter(): void { desis(0.03, 3000, 0.4); }

/** Sakelar utama museum, disusul lampu yang berkedip. */
export function suaraLampu(): void {
  dentum(130, 0.18, 0.6);
  desis(0.05, 1500, 0.4);
  for (const t of [220, 480]) setTimeout(() => desis(0.03, 3600, 0.25), t);
}

export function suaraPaku(): void {
  for (const t of [0, 170]) setTimeout(() => { dentum(310, 0.07, 0.4); desis(0.03, 2600, 0.25); }, t);
}
