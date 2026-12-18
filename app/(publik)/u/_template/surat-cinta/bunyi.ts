/* Efek suara pendek (Web Audio, tanpa berkas): retak segel, kertas, pena, cap, sobekan, selotip.
   Musik latar BUKAN dari sini: musik memakai <audio> dari tautan musik undangan. Semua efek
   diam bila tamu mematikan musik (efek.aktif = false). */

let ctx: AudioContext | null = null;
let sfx: GainNode | null = null;

export const efek = { aktif: true };

function ambil(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sfx = ctx.createGain();
    sfx.gain.value = 0.9;
    sfx.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/** Panggil dari gestur tamu (ketukan) supaya AudioContext boleh berbunyi. */
export function siapkanBunyi(): void {
  ambil();
}

/** Derau pendek dengan filter bandpass (dasar semua bunyi kertas). */
export function desis(durasi: number, frek: number, q: number, vol: number, jeda = 0): void {
  if (!efek.aktif) return;
  const a = ambil();
  if (!a || !sfx) return;
  const t = a.currentTime + jeda;
  const n = Math.max(1, Math.floor(a.sampleRate * durasi));
  const buf = a.createBuffer(1, n, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = frek;
  f.Q.value = q;
  const g = a.createGain();
  g.gain.setValueAtTime(vol, t);
  src.connect(f); f.connect(g); g.connect(sfx);
  src.start(t);
}

function dentum(frek: number, durasi: number, vol: number, jeda = 0): void {
  if (!efek.aktif) return;
  const a = ambil();
  if (!a || !sfx) return;
  const t = a.currentTime + jeda;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(frek, t);
  o.frequency.exponentialRampToValueAtTime(frek * 0.5, t + durasi);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + durasi);
  o.connect(g); g.connect(sfx);
  o.start(t); o.stop(t + durasi + 0.05);
}

export function suaraRetak(): void { desis(0.06, 2400, 1.2, 0.9); desis(0.09, 900, 2, 0.6, 0.03); dentum(140, 0.25, 0.4); }
export function suaraKertas(): void { for (let i = 0; i < 5; i++) desis(0.12 + Math.random() * 0.1, 2600 + Math.random() * 2600, 0.7, 0.16, i * 0.07); }
export function suaraPena(): void { desis(0.05, 3800 + Math.random() * 1500, 2.5, 0.05); }
export function suaraCap(): void { dentum(95, 0.3, 0.7); desis(0.05, 600, 1, 0.4); }
export function suaraSobek(): void { for (let i = 0; i < 10; i++) desis(0.04, 1800 + Math.random() * 2600, 1.5, 0.22, i * 0.035); }
export function suaraWhoosh(): void { desis(0.8, 900, 0.5, 0.28); desis(0.6, 2200, 0.7, 0.12, 0.1); }
export function suaraSelotip(): void { for (let i = 0; i < 7; i++) desis(0.03, 4200, 3, 0.14, i * 0.028); }

export function getar(pola: number | number[]): void {
  try { navigator.vibrate?.(pola); } catch { /* perangkat tanpa getar */ }
}
