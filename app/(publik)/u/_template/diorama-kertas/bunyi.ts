/* Suara Diorama Kertas (Web Audio, tanpa berkas): desir kertas saat berpindah adegan dan kotak musik
   gubahan sendiri, diport dari demo. Konteks audio dibuat saat aktifkanBunyi(true) dipanggil dari
   gestur tamu. Tombol suara mematikan efek dan musik sekaligus. */

let ctx: AudioContext | null = null;
let aktif = false;
let master: GainNode | null = null;
let jadwal: ReturnType<typeof setInterval> | undefined;
let waktuNot = 0;
let ketuk = 0;

let kertasBuf: AudioBuffer | null = null;
const LAMA_DESIR = 0.42;

/** Buat konteks audio (masih diam) dan bunyi desir lebih awal; membunyikannya tetap butuh gestur. */
export function siapkanBunyi(): boolean {
  try {
    if (!ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
    }
    if (!kertasBuf) {
      kertasBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * LAMA_DESIR), ctx.sampleRate);
      const d = kertasBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35);
    }
    return true;
  } catch {
    return false;
  }
}

export function aktifkanBunyi(nyala: boolean): boolean {
  aktif = nyala;
  if (!nyala) return true;
  try {
    if (!siapkanBunyi() || !ctx) return false;
    if (ctx.state === 'suspended') void ctx.resume();
    return true;
  } catch {
    return false;
  }
}

/** Desir kertas. */
export function desir(vol = 1): void {
  if (!ctx || !aktif) return;
  const src = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  const t = ctx.currentTime;
  src.buffer = kertasBuf;
  f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.7;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.05 * vol, t + 0.05);
  g.gain.exponentialRampToValueAtTime(0.0001, t + LAMA_DESIR);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
}

function bel(m: number, t: number, vol: number, tujuan: AudioNode): void {
  if (!ctx) return;
  for (const [kali, keras, lama] of [[1, vol, 1.6], [4.02, vol * 0.18, 0.35]]) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = 440 * 2 ** ((m - 69) / 12) * kali;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(keras, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g).connect(tujuan);
    o.start(t); o.stop(t + 1.7);
  }
}

/** Tiga denting naik saat RSVP atau doa terkirim. */
export function denting(): void {
  if (!ctx || !aktif) return;
  const { currentTime: t, destination } = ctx;
  [84, 88, 91].forEach((m, i) => bel(m, t + i * 0.09, 0.05, destination));
}

/* F - C - Dm - Bb, delapan ketukan per birama; melodi masuk di putaran genap */
const AKOR = [[53, 60, 65, 69], [48, 55, 60, 64], [50, 57, 62, 65], [46, 53, 58, 62]];
const MEL = [77, 0, 76, 0, 72, 0, 74, 76, 76, 0, 74, 0, 72, 0, 67, 0, 69, 0, 72, 0, 74, 0, 77, 0, 74, 0, 72, 0, 70, 0, 72, 0];
const KETUK = 60 / 84 / 2;

function isi(): void {
  if (!ctx || !master) return;
  while (waktuNot < ctx.currentTime + 0.4) {
    const sub = ketuk % 8;
    if (sub % 2 === 0) bel(AKOR[Math.floor(ketuk / 8) % 4][sub / 2] + 12, waktuNot, 0.035, master);
    const m = MEL[ketuk % 32];
    if (m && Math.floor(ketuk / 32) % 2 === 1) bel(m, waktuNot, 0.06, master);
    waktuNot += KETUK;
    ketuk++;
  }
}

/** Nyalakan/matikan kotak musik (panggil aktifkanBunyi(true) lebih dulu). */
export function kotakMusik(nyala: boolean): void {
  clearInterval(jadwal);
  if (!ctx) return;
  const t = ctx.currentTime;
  if (!nyala) {
    master?.gain.cancelScheduledValues(t);
    master?.gain.setTargetAtTime(0.0001, t, 0.2);
    return;
  }
  if (!master) {
    master = ctx.createGain();
    const tunda = ctx.createDelay();
    const umpan = ctx.createGain();
    const basah = ctx.createGain();
    tunda.delayTime.value = 0.34; umpan.gain.value = 0.3; basah.gain.value = 0.28;
    master.connect(ctx.destination);
    master.connect(tunda); tunda.connect(umpan); umpan.connect(tunda); tunda.connect(basah); basah.connect(ctx.destination);
  }
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(0.0001, t);
  master.gain.exponentialRampToValueAtTime(0.9, t + 2);
  waktuNot = t + 0.15;
  jadwal = setInterval(isi, 100);
  isi();
}
