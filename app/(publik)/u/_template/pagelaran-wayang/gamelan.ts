/* Gamelan sintetis laras slendro (Web Audio, tanpa berkas), diport dari demo Pagelaran Wayang.
   Dipakai hanya bila undangan tidak punya musik sendiri. Konteks audio baru dibuat saat
   gamelan(true) dipanggil dari gestur tamu (tombol "Nyalakan blencong" atau tombol suara). */

const SL: Record<number, number> = { 1: 270, 2: 310, 3: 357, 5: 410, 6: 471 };
const BALUNGAN = [6, 5, 3, 2, 3, 5, 2, 1, 2, 3, 5, 6, 3, 2, 1, 6];
const SARON: [number, number][] = [[1, 1], [2.76, 0.28], [5.4, 0.08]];
const GONG: [number, number][] = [[1, 1], [1.012, 0.8], [2.02, 0.3], [2.9, 0.1]];

let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let jam: ReturnType<typeof setInterval> | undefined;
let kapan = 0;
let ke = 0;

function pukul(f: number, t: number, lama: number, kuat: number, harm: [number, number][]): void {
  if (!ctx || !out) return;
  for (const [m, a] of harm) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(kuat * a, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama / Math.sqrt(m));
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + lama + 0.1);
  }
}

function isi(): void {
  if (!ctx) return;
  while (kapan < ctx.currentTime + 0.7) {
    const n = BALUNGAN[ke % 16];
    const sesudah = BALUNGAN[(ke + 1) % 16];
    pukul(SL[n], kapan, 2.2, 0.1, SARON);
    pukul(SL[n] * 2, kapan + 0.425, 0.9, 0.03, SARON);
    pukul(SL[sesudah] * 2, kapan + 0.64, 0.9, 0.025, SARON);
    if (ke % 4 === 3) pukul(SL[n] / 2, kapan, 3.6, 0.13, GONG);
    if (ke % 16 === 15) pukul(62, kapan, 7, 0.34, GONG);
    kapan += 0.85;
    ke++;
  }
}

/** Nyalakan/matikan gamelan. false bila peramban tidak mendukung Web Audio. */
export function gamelan(nyala: boolean): boolean {
  try {
    if (nyala && !ctx) {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      out = ctx.createGain();
      out.gain.value = 0.6;
      out.connect(ctx.destination);
      pukul(62, ctx.currentTime + 0.1, 7, 0.4, GONG);
      kapan = ctx.currentTime + 2.2;
    }
    if (!ctx) return !nyala;
    clearInterval(jam);
    if (nyala) {
      void ctx.resume();
      kapan = Math.max(kapan, ctx.currentTime + 0.1);
      isi();
      jam = setInterval(isi, 250);
    } else {
      void ctx.suspend();
    }
    return true;
  } catch {
    return false;
  }
}
