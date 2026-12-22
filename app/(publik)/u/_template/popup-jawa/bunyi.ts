/* Suara template Pop-up Jawa (Web Audio, tanpa berkas): efek kertas/segel/stempel dan gamelan pelog.
   Gamelan hanya dipakai bila undangan tidak punya musik sendiri (tautan.musik); bila ada, Kerangka
   memutar <audio>. Tombol bisu mematikan keduanya lewat `efek.aktif`. Konteks audio baru dibuat saat
   `siapkanBunyi()` dipanggil dari gestur tamu. */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let sfx: GainNode | null = null;
let derau: AudioBuffer | null = null;
let penjadwal: ReturnType<typeof setInterval> | null = null;
let langkah = 0;
let waktuNext = 0;

export const efek = { aktif: true };

export function siapkanBunyi(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    const kompres = ctx.createDynamicsCompressor();
    kompres.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0; master.connect(kompres);
    sfx = ctx.createGain(); sfx.gain.value = 0.55; sfx.connect(kompres);
    derau = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.6), ctx.sampleRate);
    const d = derau.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Jeda/lanjut konteks saat tab disembunyikan. */
export function jedaKonteks(jeda: boolean): void {
  if (!ctx) return;
  if (jeda) void ctx.suspend(); else if (efek.aktif) void ctx.resume();
}

export function desis(dur: number, frek: number, vol: number, tipe: BiquadFilterType = 'bandpass', qv = 0.9): void {
  if (!ctx || !sfx || !derau || !efek.aktif) return;
  const t = ctx.currentTime;
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = derau; f.type = tipe; f.frequency.value = frek; f.Q.value = qv;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f); f.connect(g); g.connect(sfx);
  s.start(t); s.stop(t + dur + 0.05);
}

export function dentum(frek: number, dur: number, vol: number): void {
  if (!ctx || !sfx || !efek.aktif) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(frek, t);
  o.frequency.exponentialRampToValueAtTime(frek * 0.45, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g); g.connect(sfx);
  o.start(t); o.stop(t + dur + 0.05);
}

export function suaraKertas(): void {
  desis(0.28, 2600, 0.22);
  setTimeout(() => desis(0.18, 4200, 0.12), 90);
}

export function suaraSegel(): void {
  desis(0.12, 1800, 0.5, 'highpass', 0.5);
  dentum(180, 0.12, 0.35);
}

export function suaraStempel(): void {
  dentum(110, 0.22, 0.6);
  desis(0.1, 900, 0.3, 'lowpass');
}

/* ---------- Gamelan pelog: sinus dengan parsial tak-harmonis, peluruhan eksponensial ---------- */

type Parsial = [number, number][];

function bilah(t: number, f: number, vol: number, dur: number, parsial: Parsial): void {
  if (!ctx || !master) return;
  for (const [k, a] of parsial) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f * k;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * a, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur / Math.sqrt(k));
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + 0.1);
  }
}

const PELOG = [0, 120, 270, 540, 675, 785, 950].map((c) => 293.66 * 2 ** (c / 1200));
const nadaPelog = (n: number, okt = 0) => PELOG[(n - 1) % 7] * 2 ** okt;
const BALUNGAN = [3, 5, 6, 5, 3, 2, 1, 2, 3, 5, 6, 7, 6, 5, 3, 2];
const KETUK = 0.82;

function mainkan(i: number, t: number): void {
  const b = BALUNGAN[i % 16];
  const b2 = BALUNGAN[(i + 1) % 16];
  bilah(t, nadaPelog(b), 0.32, 2.2, [[1, 1], [2.76, 0.3], [5.4, 0.08]]); // saron
  bilah(t, nadaPelog(b, 1), 0.1, 1.2, [[1, 1], [2.02, 0.2]]); // bonang imbal
  bilah(t + KETUK / 2, nadaPelog(b2, 1), 0.08, 1.1, [[1, 1], [2.02, 0.2]]);
  if (i % 16 === 7) bilah(t, nadaPelog(b, -1), 0.3, 3.5, [[1, 1], [1.5, 0.15]]); // kempul
  if (i % 16 === 15) bilah(t + 0.05, 64, 0.55, 7, [[1, 1], [1.012, 0.7], [2.04, 0.2]]); // gong ageng
}

function jadwal(): void {
  if (!ctx) return;
  while (waktuNext < ctx.currentTime + 0.7) { mainkan(langkah++, waktuNext); waktuNext += KETUK; }
}

/** Nyalakan/matikan gamelan sintesis (dipakai hanya bila undangan tanpa musik sendiri). */
export function gamelan(nyala: boolean): void {
  if (!siapkanBunyi() || !ctx || !master) return;
  const t = ctx.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setTargetAtTime(nyala ? 0.2 : 0, t, nyala ? 0.8 : 0.15);
  if (nyala && !penjadwal) {
    waktuNext = ctx.currentTime + 0.15;
    penjadwal = setInterval(jadwal, 150);
  }
  if (!nyala && penjadwal) {
    setTimeout(() => {
      if (!efek.aktif && penjadwal) { clearInterval(penjadwal); penjadwal = null; }
    }, 600);
  }
}
