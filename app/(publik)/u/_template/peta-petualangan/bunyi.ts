/* Suara Peta Petualangan (Web Audio, tanpa berkas): efek segel/koin/peti dan BGM harpa sintesis,
   diport dari demo. Konteks audio dibuat saat aktifkanBunyi(true) dipanggil dari gestur tamu.
   Tombol suara mematikan efek dan BGM sekaligus. */

let ctx: AudioContext | null = null;
let aktif = false;
let master: GainNode | null = null;
let jadwal: ReturnType<typeof setInterval> | undefined;
let waktuNot = 0;
let langkah = 0;

export function aktifkanBunyi(nyala: boolean): boolean {
  aktif = nyala;
  if (!nyala) return true;
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') void ctx.resume();
    return true;
  } catch {
    return false;
  }
}

function desis(durasi: number, frek: number, q: number, vol: number, tunda = 0): void {
  if (!ctx || !aktif) return;
  const n = Math.floor(ctx.sampleRate * durasi);
  const buf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = frek; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(ctx.currentTime + tunda);
}

function nada(frek: number, tunda: number, vol: number, panjang: number, tipe: OscillatorType = 'square'): void {
  if (!ctx || !aktif) return;
  const t = ctx.currentTime + tunda;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipe; o.frequency.value = frek;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + panjang);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + panjang + 0.05);
}

export function suaraRetak(): void { desis(0.07, 2200, 1.2, 0.9); desis(0.1, 700, 2, 0.6, 0.03); }
export function suaraGulung(): void { desis(1, 900, 0.5, 0.22); desis(0.8, 2400, 0.6, 0.1, 0.15); }
export function suaraKoin(): void { nada(988, 0, 0.06, 0.12); nada(1319, 0.08, 0.06, 0.35); }
export function suaraLevel(): void { [523, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.09, 0.06, 0.3)); }
export function suaraPeti(): void {
  desis(0.25, 600, 1, 0.4);
  [784, 988, 1175, 1568].forEach((f, i) => nada(f, 0.15 + i * 0.07, 0.05, 0.4, 'triangle'));
}

/* D - A - Bm - G, tiap birama 8 ketukan arpeggio + melodi */
const AKOR = [[50, 57, 62, 66], [45, 52, 57, 61], [47, 54, 59, 62], [43, 50, 55, 59]];
const URUT = [0, 1, 2, 3, 2, 1, 2, 3];
const MEL = [74, 0, 78, 0, 76, 74, 0, 0, 73, 0, 76, 0, 81, 0, 0, 0, 78, 0, 74, 0, 76, 78, 0, 0, 79, 0, 78, 76, 74, 0, 0, 0];
const KETUK = 60 / 92 / 2;

function petik(m: number, t: number, vol: number, pjg: number): void {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const f = ctx.createBiquadFilter();
  o.type = 'triangle'; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
  f.type = 'lowpass';
  f.frequency.setValueAtTime(4200, t);
  f.frequency.exponentialRampToValueAtTime(900, t + pjg * 0.6);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + pjg);
  o.connect(f).connect(g).connect(master);
  o.start(t); o.stop(t + pjg + 0.05);
}

function isi(): void {
  if (!ctx) return;
  while (waktuNot < ctx.currentTime + 0.4) {
    const sub = langkah % 8;
    const akor = AKOR[Math.floor(langkah / 8) % 4];
    petik(akor[URUT[sub]] + 12, waktuNot, 0.045, 1.4);
    if (sub === 0) petik(akor[0], waktuNot, 0.07, 2.4);
    const m = MEL[langkah % 32];
    if (m && Math.floor(langkah / 32) % 2 === 1) petik(m, waktuNot, 0.075, 1.8);
    waktuNot += KETUK;
    langkah++;
  }
}

/** Nyalakan/matikan BGM harpa (panggil aktifkanBunyi(true) lebih dulu). */
export function harpa(nyala: boolean): void {
  clearInterval(jadwal);
  if (!ctx) return;
  if (!nyala) {
    master?.gain.cancelScheduledValues(ctx.currentTime);
    master?.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
    return;
  }
  if (!master) {
    master = ctx.createGain();
    const tunda = ctx.createDelay();
    const umpan = ctx.createGain();
    const basah = ctx.createGain();
    tunda.delayTime.value = 0.3; umpan.gain.value = 0.32; basah.gain.value = 0.3;
    master.connect(ctx.destination);
    master.connect(tunda); tunda.connect(umpan); umpan.connect(tunda); tunda.connect(basah); basah.connect(ctx.destination);
  }
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.85, ctx.currentTime + 2);
  waktuNot = ctx.currentTime + 0.15;
  jadwal = setInterval(isi, 100);
  isi();
}
