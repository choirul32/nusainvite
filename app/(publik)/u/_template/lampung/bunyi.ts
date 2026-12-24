import { efek, siapkanBunyi } from '../popup-jawa/bunyi';

/* Tabuhan perunggu pembuka template Lampung (Web Audio, tanpa berkas). Nadanya mengikuti waktu di
   linimasa.ts dan bisa dihentikan bila tamu menekan Lewati.
   Polanya gubahan sendiri bernuansa gong berderet, bukan rekaman atau nama tabuhan tertentu. */

const NADA = [0, 200, 400, 700, 900, 1200].map((c) => 392 * 2 ** (c / 1200));
const PARSIAL: [number, number][] = [[1, 1], [2.01, 0.34], [2.83, 0.2], [4.6, 0.07]];

let keluaran: GainNode | null = null;
let penjadwal: ReturnType<typeof setInterval> | null = null;

function pukul(ctx: AudioContext, ke: GainNode, t: number, f: number, vol: number, dur: number): void {
  for (const [k, a] of PARSIAL) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f * k;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol * a, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0005, t + dur / Math.sqrt(k));
    o.connect(g); g.connect(ke);
    o.start(t); o.stop(t + dur + 0.05);
  }
}

function gendang(ctx: AudioContext, ke: GainNode, t: number, f: number, vol: number): void {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 0.16);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + 0.2);
  o.connect(g); g.connect(ke);
  o.start(t); o.stop(t + 0.25);
}

/** Mainkan tabuhan. `pesta`, `puncak`, dan `selesai` dalam detik sejak dipanggil. Nada dijadwalkan sedikit
    demi sedikit: membuat ratusan osilator sekaligus menahan animasi tepat saat siger diketuk. */
export function tabuhan(pesta: number, puncak: number, selesai: number): void {
  const ctx = siapkanBunyi();
  if (!ctx || !efek.aktif) return;
  hentikanTabuhan();
  const ke = ctx.createGain();
  ke.gain.value = 0.2;
  ke.connect(ctx.destination);
  keluaran = ke;
  const t0 = ctx.currentTime + 0.03;
  const antre: [number, (t: number) => void][] = [];
  const bilah = (t: number, f: number, vol: number, dur: number) => antre.push([t, (kini) => pukul(ctx, ke, kini, f, vol, dur)]);

  bilah(0, 98, 0.8, 3.5);
  const pelan = [0, 2, 3, 2, 4, 3];
  pelan.forEach((n, i) => bilah(0.2 + (i * (pesta - 0.2)) / pelan.length, NADA[n], 0.45, 1.3));
  const ramai = [5, 4, 3, 4, 5, 3, 2, 3, 4, 2, 3, 0];
  let i = 0;
  for (let t = pesta; t < puncak - 0.05; t += 0.155, i++) {
    bilah(t, NADA[ramai[i % ramai.length]], i % 3 === 0 ? 0.55 : 0.36, 0.6);
    const [f, vol] = i % 4 === 0 ? [120, 0.9] : i % 4 === 3 ? [210, 0.5] : [0, 0];
    if (f) antre.push([t, (kini) => gendang(ctx, ke, kini, f, vol)]);
  }
  bilah(puncak, 98, 1.1, 5);
  for (const n of [0, 2, 3, 5]) bilah(puncak + n * 0.03, NADA[n], 0.4, 2.6);
  ke.gain.setValueAtTime(0.2, t0 + selesai - 1);
  ke.gain.linearRampToValueAtTime(0.0001, t0 + selesai + 1.2);

  let sudah = 0;
  const isi = () => {
    for (; sudah < antre.length && t0 + antre[sudah][0] < ctx.currentTime + 0.6; sudah++) antre[sudah][1](t0 + antre[sudah][0]);
    if (sudah === antre.length && penjadwal) { clearInterval(penjadwal); penjadwal = null; }
  };
  penjadwal = setInterval(isi, 200);
  isi();
}

export function hentikanTabuhan(): void {
  if (penjadwal) { clearInterval(penjadwal); penjadwal = null; }
  if (!keluaran) return;
  const g = keluaran;
  keluaran = null;
  const t = g.context.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setTargetAtTime(0, t, 0.08);
  setTimeout(() => g.disconnect(), 600);
}

/** Ketukan kecil berderet mengiringi nama yang disulam. `tunda` dan `lama` dalam detik. */
export function suaraSulam(tunda: number, lama: number): void {
  const ctx = siapkanBunyi();
  if (!ctx || !efek.aktif) return;
  hentikanTabuhan();
  const ke = ctx.createGain();
  ke.gain.value = 0.12;
  ke.connect(ctx.destination);
  keluaran = ke;
  const n = Math.max(3, Math.round(lama / 0.3));
  for (let i = 0; i < n; i++) pukul(ctx, ke, ctx.currentTime + tunda + (i * lama) / n, NADA[i % NADA.length], 0.4, 0.8);
}
