/* Efek suara pendek (Web Audio, tanpa berkas). Dipanggil dari kerangka hanya saat musik
   menyala, jadi tamu yang menjeda musik juga tidak mendengar efek. */

let ctx: AudioContext | null = null;

function ambilCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function derau(c: AudioContext, detik: number, tipe: BiquadFilterType, dari: number, ke: number, puncak: number, tunda = 0) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * detik), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  const g = c.createGain();
  const t = c.currentTime + tunda;
  f.type = tipe;
  f.frequency.setValueAtTime(dari, t);
  f.frequency.exponentialRampToValueAtTime(ke, t + detik);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(puncak, t + detik * 0.2);
  g.gain.exponentialRampToValueAtTime(0.0001, t + detik);
  src.connect(f); f.connect(g); g.connect(c.destination);
  src.start(t);
}

function nada(c: AudioContext, freq: number, tunda: number, lama: number, puncak: number, akhir = freq) {
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + tunda;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(akhir, t + lama);
  g.gain.setValueAtTime(puncak, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + lama);
}

/** Tirai plastik jendela digeser ke atas, lalu "ding-dong" kabin. */
export function bunyiTirai(): void {
  const c = ambilCtx();
  if (!c) return;
  derau(c, 0.55, 'bandpass', 500, 1900, 0.16);
  nada(c, 110, 0.52, 0.12, 0.25, 60);
  nada(c, 659, 0.75, 1.3, 0.12);
  nada(c, 523, 1.15, 1.6, 0.12);
}

/** Cap karet menghantam tiket. */
export function bunyiCap(): void {
  const c = ambilCtx();
  if (!c) return;
  nada(c, 150, 0, 0.18, 0.5, 45);
  derau(c, 0.09, 'lowpass', 1800, 300, 0.35);
}
