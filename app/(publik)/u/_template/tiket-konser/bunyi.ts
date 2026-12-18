/* Efek suara pendek (Web Audio, tanpa berkas). Musik latar BUKAN dari sini: musik memakai
   <audio> dari tautan musik undangan. Semua efek ikut diam bila tamu mematikan musik. */

let ctx: AudioContext | null = null;

/** Diubah tombol musik: mati = semua efek diam (kecuali sobekan & pembuka, seperti demo). */
export const efek = { aktif: true };

function ambilCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

/* Derau kasar dengan "serat" acak supaya terdengar seperti kertas, bukan desis. */
function derau(c: AudioContext, detik: number): AudioBuffer {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * detik), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (Math.random() < 0.08 ? 1 : 0.35);
  return buf;
}

function filterDerau(c: AudioContext, detik: number, tipe: BiquadFilterType, freq: number, q = 0.5) {
  const src = c.createBufferSource();
  src.buffer = derau(c, detik);
  const f = c.createBiquadFilter();
  f.type = tipe;
  f.frequency.value = freq;
  f.Q.value = q;
  src.connect(f);
  return { src, f };
}

function naikTurun(c: AudioContext, puncak: number, naik: number, total: number, mulai = c.currentTime) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, mulai);
  g.gain.exponentialRampToValueAtTime(puncak, mulai + naik);
  g.gain.exponentialRampToValueAtTime(0.0001, mulai + total);
  return g;
}

/** Bunyi kertas disobek. */
export function bunyiSobek(): void {
  const c = ambilCtx();
  if (!c) return;
  const now = c.currentTime;
  const { src, f } = filterDerau(c, 0.42, 'bandpass', 1600, 0.9);
  f.frequency.setValueAtTime(1600, now);
  f.frequency.linearRampToValueAtTime(3600, now + 0.38);
  const g = naikTurun(c, 0.5, 0.03, 0.42, now);
  f.connect(g); g.connect(c.destination);
  src.start(now);
}

/** Dentuman lampu panggung menyala + sorak penonton yang membesar. */
export function bunyiMulaiPertunjukan(): void {
  const c = ambilCtx();
  if (!c) return;
  const now = c.currentTime;
  [0.15, 0.4, 0.65].forEach((t) => {
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(130, now + t);
    o.frequency.exponentialRampToValueAtTime(42, now + t + 0.28);
    g.gain.setValueAtTime(0.55, now + t);
    g.gain.exponentialRampToValueAtTime(0.0001, now + t + 0.34);
    o.connect(g); g.connect(c.destination);
    o.start(now + t); o.stop(now + t + 0.36);
  });
  const { src, f } = filterDerau(c, 2.6, 'bandpass', 900);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now + 0.5);
  g.gain.exponentialRampToValueAtTime(0.09, now + 1.3);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
  f.connect(g); g.connect(c.destination);
  src.start(now + 0.5);
}

/** Tik hitung mundur 3-2-1. */
export function bunyiTik(terakhir: boolean): void {
  const c = efek.aktif ? ambilCtx() : null;
  if (!c) return;
  const now = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'square';
  o.frequency.setValueAtTime(terakhir ? 1320 : 880, now);
  g.gain.setValueAtTime(0.06, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + (terakhir ? 0.35 : 0.12));
  o.connect(g); g.connect(c.destination);
  o.start(now); o.stop(now + 0.4);
}

/** Sorak penonton: derau bandpass yang naik lalu turun. */
export function bunyiSorak(detik = 2.4, puncak = 0.09, freq = 900): void {
  const c = efek.aktif ? ambilCtx() : null;
  if (!c) return;
  const { src, f } = filterDerau(c, detik, 'bandpass', freq);
  const g = naikTurun(c, puncak, detik * 0.3, detik);
  f.connect(g); g.connect(c.destination);
  src.start(c.currentTime);
}

/** Klik rana kamera. */
export function bunyiFlash(): void {
  const c = efek.aktif ? ambilCtx() : null;
  if (!c) return;
  const now = c.currentTime;
  const { src, f } = filterDerau(c, 0.05, 'highpass', 3000);
  const g = c.createGain();
  g.gain.setValueAtTime(0.18, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  f.connect(g); g.connect(c.destination);
  src.start(now);
}

/** Tepuk tangan: banyak letupan derau pendek acak. */
export function bunyiTepuk(detik = 2): void {
  const c = efek.aktif ? ambilCtx() : null;
  if (!c) return;
  const now = c.currentTime;
  const buf = derau(c, 0.03);
  for (let i = 0; i < detik * 28; i++) {
    const t = now + Math.random() * detik;
    const src = c.createBufferSource();
    src.buffer = buf;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100 + Math.random() * 900;
    const g = c.createGain();
    g.gain.setValueAtTime(0.12 * (1 - (t - now) / detik) + 0.01, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
    src.connect(bp); bp.connect(g); g.connect(c.destination);
    src.start(t);
  }
}
