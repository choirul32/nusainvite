import { efek, siapkanBunyi } from '../popup-jawa/bunyi.ts';

/* Alat bunyi bersama seri adat (Web Audio, tanpa berkas): bilah perunggu, senar petik, suling, gendang.
   Tiap template menyusun lagunya sendiri sebagai daftar [detik, bunyikan]; semuanya gubahan sendiri
   bernuansa daerah, bukan rekaman. Nada dijadwalkan sedikit demi sedikit karena membuat ratusan
   osilator sekaligus menahan animasi. */

export type Alat = (ctx: AudioContext, ke: AudioNode, t: number) => void;
export type Nada = [detik: number, alat: Alat];

/** Tangga nada dari sen terhadap nada dasar. */
export const tangga = (dasar: number, sen: number[]) => (n: number) => {
  const okt = Math.floor(n / sen.length);
  return dasar * 2 ** ((sen[((n % sen.length) + sen.length) % sen.length] + okt * 1200) / 1200);
};

const PERUNGGU: [number, number][] = [[1, 1], [2.01, 0.32], [2.83, 0.18], [4.6, 0.06]];

function redam(ctx: AudioContext, ke: AudioNode, t: number, vol: number, naik: number, dur: number): GainNode {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + naik);
  g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
  g.connect(ke);
  return g;
}

/** Bilah atau gong perunggu. `ombak` memberi getaran lambat khas gamelan Bali. */
export const bilah = (f: number, vol = 0.4, dur = 1.4, ombak = 0): Alat => (ctx, ke, t) => {
  for (const [k, a] of PERUNGGU) {
    for (const geser of ombak ? [0, ombak] : [0]) {
      const o = ctx.createOscillator();
      o.frequency.value = f * k + geser;
      o.connect(redam(ctx, ke, t, (vol * a) / (ombak ? 1.6 : 1), 0.005, dur / Math.sqrt(k)));
      o.start(t); o.stop(t + dur + 0.05);
    }
  }
};

const senar = new Map<string, AudioBuffer>();
function bufferSenar(ctx: AudioContext, f: number, dur: number): AudioBuffer {
  const kunci = `${Math.round(f)}:${dur}`;
  const ada = senar.get(kunci);
  if (ada) return ada;
  /* Karplus-Strong: derau pendek yang dirata-rata berulang terdengar seperti senar dipetik. */
  const sr = ctx.sampleRate;
  const n = Math.max(2, Math.round(sr / f));
  const b = ctx.createBuffer(1, Math.floor(sr * dur), sr);
  const d = b.getChannelData(0);
  let lalu = 0;
  for (let i = 0; i < n; i++) { lalu = 0.55 * lalu + 0.45 * (Math.random() * 2 - 1); d[i] = lalu * 2; }
  const luruh = 0.5 * (1 - 0.012 * (f / 440));
  for (let i = n; i < d.length; i++) d[i] = (d[i - n] + d[i - n + 1]) * luruh;
  const ekor = Math.floor(sr * 0.08);
  for (let i = 0; i < ekor; i++) d[d.length - 1 - i] *= i / ekor;
  senar.set(kunci, b);
  return b;
}

/** Senar petik (kacapi, kecapi, gambus). */
export const petik = (f: number, vol = 0.5, dur = 1.6): Alat => (ctx, ke, t) => {
  const s = ctx.createBufferSource();
  const g = ctx.createGain();
  s.buffer = bufferSenar(ctx, f, dur);
  g.gain.value = vol;
  s.connect(g); g.connect(ke);
  s.start(t);
};

/** Suling atau saluang: sinus bergetar halus dengan sedikit napas. */
export const tiup = (f: number, vol = 0.16, dur = 0.9): Alat => (ctx, ke, t) => {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.09);
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0, t + dur);
  g.connect(ke);
  const getarNada = ctx.createOscillator();
  const dalam = ctx.createGain();
  getarNada.frequency.value = 5.2; dalam.gain.value = f * 0.011;
  getarNada.connect(dalam);
  for (const [k, a] of [[1, 1], [2, 0.18], [3, 0.05]]) {
    const o = ctx.createOscillator();
    const v = ctx.createGain();
    o.frequency.value = f * k; v.gain.value = a;
    dalam.connect(o.frequency);
    o.connect(v); v.connect(g);
    o.start(t); o.stop(t + dur + 0.05);
  }
  getarNada.start(t + 0.15); getarNada.stop(t + dur + 0.05);
};

/** Pukulan kulit: gendang, kendang, tifa. */
export const gendang = (f = 120, vol = 0.8, dur = 0.22): Alat => (ctx, ke, t) => {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.5, t + dur * 0.7);
  o.connect(redam(ctx, ke, t, vol, 0.003, dur));
  o.start(t); o.stop(t + dur + 0.05);
};

let derau: AudioBuffer | null = null;
/** Desis tersaring: angin, ombak, petasan, kain. */
export const angin = (f: number, vol: number, dur: number, tipe: BiquadFilterType = 'bandpass', naik = 0.02): Alat => (ctx, ke, t) => {
  if (!derau) {
    derau = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = derau.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const s = ctx.createBufferSource();
  const p = ctx.createBiquadFilter();
  s.buffer = derau; s.loop = true;
  p.type = tipe; p.frequency.value = f; p.Q.value = 0.8;
  s.connect(p); p.connect(redam(ctx, ke, t, vol, naik, dur));
  s.start(t, Math.random()); s.stop(t + dur + 0.05);
};

/* Peramban menolak suara sebelum tamu menyentuh layar; jangan membuat konteks audio lebih awal. */
const boleh = () => navigator.userActivation?.hasBeenActive ?? true;

let keluaran: GainNode | null = null;
let jam: ReturnType<typeof setInterval> | null = null;

/** Mainkan daftar nada (harus urut waktu). Bila `redup` diisi, volume turun pelan mulai detik itu.
    false = peramban belum mengizinkan suara (tamu belum mengangkat jari) atau suara dibisukan. */
export function mainkan(nada: Nada[], vol = 0.22, redup?: number): boolean {
  const ctx = efek.aktif && boleh() ? siapkanBunyi() : null;
  if (!ctx) return false;
  hentikan();
  const ke = ctx.createGain();
  const t0 = ctx.currentTime + 0.03;
  ke.gain.setValueAtTime(vol, t0);
  if (redup !== undefined) { ke.gain.setValueAtTime(vol, t0 + redup); ke.gain.linearRampToValueAtTime(0.0001, t0 + redup + 2.2); }
  ke.connect(ctx.destination);
  keluaran = ke;
  let sudah = 0;
  const isi = () => {
    for (; sudah < nada.length && t0 + nada[sudah][0] < ctx.currentTime + 0.5; sudah++) nada[sudah][1](ctx, ke, Math.max(ctx.currentTime, t0 + nada[sudah][0]));
    if (sudah >= nada.length && jam) { clearInterval(jam); jam = null; }
  };
  jam = setInterval(isi, 160);
  isi();
  return true;
}

/** Satu bunyi pendek di atas yang sedang berjalan (ketukan, kelopak, koin). */
export function sekali(alat: Alat | Alat[], vol = 0.22, tunda = 0): void {
  const ctx = efek.aktif && boleh() ? siapkanBunyi() : null;
  if (!ctx || ctx.state !== 'running') return;
  const ke = ctx.createGain();
  ke.gain.value = vol;
  ke.connect(ctx.destination);
  for (const a of Array.isArray(alat) ? alat : [alat]) a(ctx, ke, ctx.currentTime + tunda + 0.005);
  setTimeout(() => ke.disconnect(), 6000);
}

export function hentikan(): void {
  if (jam) { clearInterval(jam); jam = null; }
  if (!keluaran) return;
  const g = keluaran;
  keluaran = null;
  const t = g.context.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setTargetAtTime(0, t, 0.08);
  setTimeout(() => g.disconnect(), 700);
}
