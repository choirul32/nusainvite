import { barisNama } from '../taman/baris-nama';
import { pecahkan, type Keping, type Titik } from '../retak-emas/retak';
import { acak, garisTepi, jejak, lukisBidang, sapuan, sudutSaja, type Isi, type Peti } from './kuas';

/* Nama tamu yang dipotong dari bidang-bidang cat. Warnanya dipilih yang cukup tua di atas kertas krem. */
const HURUF = "'TK Cantora', Georgia, serif";
const TUA: Isi[] = ['#27488c', '#b8472a', '#7a3263', '#a86f0f', '#9e2f2b', '#5d6a22', '#1f3a6e'];
type Baris = { teks: string[]; u: number };

function ukur(c: CanvasRenderingContext2D, nama: string, l: number, t: number): Baris {
  let teks = barisNama(nama, 11);
  if (teks.length > 3) teks = barisNama(nama, 18);
  let u = Math.min(78, (t * 0.8) / (teks.length * 1.06));
  const lebar = () => { c.font = `400 ${u}px ${HURUF}`; return Math.max(...teks.map((x) => c.measureText(x).width)); };
  while (u > 15 && lebar() > l * 0.84) u -= 1;
  return { teks, u };
}
const tulis = (c: CanvasRenderingContext2D, { teks, u }: Baris, l: number, t: number, cara: (s: string, x: number, y: number) => void) => {
  c.font = `400 ${u}px ${HURUF}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  teks.forEach((x, i) => cara(x, l / 2, t / 2 + (i - (teks.length - 1) / 2) * u * 1.08 + u * 0.03));
};
export type NamaBidang = { keping: Keping[]; penuh: HTMLCanvasElement; sketsa: HTMLCanvasElement };

/** Siapkan nama utuh, sketsanya, dan bidang-bidang pemotongnya. */
export function siapkanNama(nama: string, l: number, t: number, D: number, peti: Peti): NamaBidang | null {
  const buat = () => { const k = document.createElement('canvas'); k.width = Math.round(l * D); k.height = Math.round(t * D); const c = k.getContext('2d'); c?.setTransform(D, 0, 0, D, 0, 0); return [k, c] as const; };
  const [penuh, c] = buat();
  const [sketsa, s] = buat();
  if (!c || !s) return null;
  const b = ukur(c, nama, l, t);
  const { keping } = pecahkan({ w: l, h: t, n: Math.min(30, 10 + nama.length), benih: 9, goyang: 0 });
  const r = acak(5);
  keping.forEach((k, i) => lukisBidang(c, k.p, { isi: TUA[(i * 3) % TUA.length], peti, i }));
  /* Goresan terang tipis di dalam huruf, seperti cat yang digaruk ujung pisau. */
  if (b.u > 40) keping.forEach((k, i) => { if (i % 3) return; const p = sudutSaja(k.p); c.globalAlpha = 0.5; for (let j = 1; j < 5; j++) { const f = j / 5; const [a, d]: Titik[] = [[p[0][0] + (p[1][0] - p[0][0]) * f, p[0][1] + (p[1][1] - p[0][1]) * f], [k.x + (p[2][0] - k.x) * f, k.y + (p[2][1] - k.y) * f]]; sapuan(c, a, d, 1.4, '#e2b04a', r); } });
  keping.forEach((k) => garisTepi(c, sudutSaja(k.p), r, Math.max(0.7, b.u * 0.026), '#17121c', 0.1));
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'destination-in'; 
  /* Huruf ditebalkan lewat topeng, lalu diberi garis luar hitam tipis di belakangnya. */
  const [topeng, m] = buat();
  if (m) { m.lineWidth = b.u * 0.075; tulis(m, b, l, t, (x, y, z) => { m.fillText(x, y, z); m.strokeText(x, y, z); }); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(topeng, 0, 0); c.restore(); }
  c.globalCompositeOperation = 'destination-over'; c.strokeStyle = '#17121c'; c.lineWidth = b.u * 0.075 + Math.min(5, b.u * 0.09); tulis(c, b, l, t, (x, y, z) => c.strokeText(x, y, z)); c.globalCompositeOperation = 'source-over';
  s.fillStyle = '#e6d5b4'; tulis(s, b, l, t, (x, y, z) => s.fillText(x, y, z));
  s.strokeStyle = '#6d5a48'; s.lineWidth = b.u > 40 ? 1.5 : 0.8; if (b.u > 40) s.setLineDash([7, 3]); tulis(s, b, l, t, (x, y, z) => s.strokeText(x, y, z));
  s.setLineDash([]); keping.forEach((k) => garisTepi(s, sudutSaja(k.p), r, 0.9, '#c4b08f', 0.45));
  return { keping, penuh, sketsa };
}

/** Gambar nama pada tahap `p` 0-1: tiap potongan terbang masuk lalu terpasang. */
export function gambarNama(c: CanvasRenderingContext2D, n: NamaBidang, l: number, t: number, p: number) {
  c.globalAlpha = p < 1 ? 1 : 0.25; c.drawImage(n.sketsa, 0, 0, l, t); c.globalAlpha = 1;
  if (p >= 1) { c.drawImage(n.penuh, 0, 0, l, t); return; }
  n.keping.forEach((k, i) => {
    const w = ((i * 37) % 100) / 100;
    const f = Math.max(0, Math.min(1, p * 1.9 - w * 0.9));
    if (f <= 0) return;
    const e = 1 - (1 - f) ** 3;
    const s = i % 2 ? 1 : -1;
    c.save();
    c.translate(k.x + s * (1 - e) * l * 0.55, k.y + (w - 0.5) * (1 - e) * t * 1.6); c.rotate(s * (1 - e) * 2.6); c.globalAlpha = Math.min(1, f * 4); c.translate(-k.x, -k.y);
    jejak(c, k.p); c.clip(); c.drawImage(n.penuh, 0, 0, l, t);
    c.restore();
  });
}
