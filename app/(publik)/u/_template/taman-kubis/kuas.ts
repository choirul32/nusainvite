import { acak, type Titik } from '../retak-emas/retak';
import { muat } from './muat';

/* Melukis bidang cat minyak dan kolase kertas di kanvas 2D: warna atau kertas bermotif, tekstur kuas, bayangan
   miring, dan garis hitam kuas kering yang patah. */

export type Motif = 'arsir' | 'liku' | 'daun' | 'ketupat' | 'jalur' | 'tulang' | 'rumput' | 'segi' | 'papan';
/** Kertas bermotif, atau warna cat "#rrggbb". */
export type Isi = Motif | `#${string}`;
export type Peti = Partial<Record<string, HTMLImageElement | null>>;
export async function muatIsi(isi: Isi[]): Promise<Peti> {
  const m = ['cat', ...new Set(isi.filter((x) => !x.startsWith('#')))];
  const g = await Promise.all(m.map((x) => muat(`/taman-kubis/${x}.webp`)));
  return Object.fromEntries(m.map((x, i) => [x, g[i]]));
}
export const jejak = (c: CanvasRenderingContext2D, p: Titik[], tutup = true) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (tutup) c.closePath(); };
const kotak = (p: Titik[]) => { const x = p.map((t) => t[0]); const y = p.map((t) => t[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)] as const; };

type OpsiBidang = { isi: Isi; peti: Peti; /** Pengacak arah dan letak motif. */ i: number; /** Lebar satu lembar motif, px. */ lebar?: number; pekat?: number; /** Warna tipis di atas motif, supaya senada dengan sekitarnya. */ lapis?: string };
/** Satu bidang tanpa garis tepi. */
export function lukisBidang(c: CanvasRenderingContext2D, p: Titik[], { isi, peti, i, lebar = 118, pekat = 1, lapis }: OpsiBidang) {
  const [x0, y0, x1, y1] = kotak(p);
  const [w, h] = [x1 - x0, y1 - y0];
  const jauh = Math.hypot(w, h);
  c.save();
  c.globalAlpha = pekat;
  jejak(c, p); c.clip();
  c.fillStyle = isi.startsWith('#') ? isi : '#8d7a5d';
  c.fillRect(x0, y0, w, h);
  const g = peti[isi];
  if (g) {
    /* Lembar motif dijajarkan bercermin, jadi sambungannya tidak tampak dan ornamennya tetap rapat di bidang besar. */
    c.save(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate([0.1, -0.32, 0.46, -0.12, 0.28, -0.52][i % 6]);
    const n = Math.ceil(jauh / 2 / lebar);
    for (let a = -n; a < n; a++) for (let b = -n; b < n; b++) { c.save(); c.translate((a + 0.5) * lebar, (b + 0.5) * lebar); c.scale(a % 2 ? -1 : 1, b % 2 ? -1 : 1); c.drawImage(g, -lebar / 2 - 0.4, -lebar / 2 - 0.4, lebar + 0.8, lebar + 0.8); c.restore(); }
    c.restore();
  }
  if (g && lapis) { c.globalAlpha = pekat * 0.4; c.fillStyle = lapis; c.fillRect(x0, y0, w, h); c.globalAlpha = pekat; }
  const cat = peti.cat;
  if (cat) {
    const l = Math.max(300, jauh);
    c.save(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate((i % 4) * 1.5708 + 0.2);
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = pekat * 0.42; c.drawImage(cat, -l * 0.72, -l * 0.72, l * 1.44, l * 1.44);
    c.globalCompositeOperation = 'soft-light'; c.globalAlpha = pekat * 0.9; c.drawImage(cat, -l * 0.72, -l * 0.72, l * 1.44, l * 1.44);
    c.restore();
  }
  /* Tiap bidang miring ke arah yang berbeda, jadi gelap di satu sisinya. */
  const a = (i * 2.4) % 6.28;
  const [cx, cy, r] = [(x0 + x1) / 2, (y0 + y1) / 2, jauh / 2];
  const b = c.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  b.addColorStop(0, 'rgba(255,240,214,.16)'); b.addColorStop(0.45, 'rgba(24,14,30,0)'); b.addColorStop(1, 'rgba(24,14,30,.27)');
  c.fillStyle = b; c.fillRect(x0, y0, w, h);
  c.restore();
}

/** Satu tarikan kuas kering: beberapa bulu sejajar yang putus di sana-sini. */
export function sapuan(c: CanvasRenderingContext2D, a: Titik, b: Titik, lebar: number, warna: string, r: () => number) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (d < 6) return;
  const [ux, uy] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d];
  const bulu = lebar < 3 ? 2 : 4;
  c.strokeStyle = warna; c.lineCap = 'butt';
  for (let k = 0; k < bulu; k++) {
    const g = ((k + 0.5) / bulu - 0.5) * lebar;
    let s = -2 + r() * 5;
    const akhir = d + 2 - r() * 6;
    c.lineWidth = (lebar / bulu) * (0.75 + r() * 0.8);
    c.globalAlpha = 0.62 + r() * 0.38;
    c.beginPath();
    while (s < akhir) {
      const n = Math.min(akhir, s + d * (0.3 + r() * 0.6) + 10);
      const w = (r() - 0.5) * lebar * 0.35;
      c.moveTo(a[0] + ux * s - uy * g, a[1] + uy * s + ux * g);
      c.lineTo(a[0] + ux * n - uy * (g + w), a[1] + uy * n + ux * (g + w));
      s = n + 2 + r() * 7;
    }
    c.stroke();
  }
  c.globalAlpha = 1;
}
/** Garis tepi bidang. Sebagian sisi sengaja dibiarkan tanpa garis. */
export function garisTepi(c: CanvasRenderingContext2D, p: Titik[], r: () => number, lebar = 3.2, warna = '#17121c', lewati = 0.2) {
  p.forEach((a, i) => { if (r() >= lewati) sapuan(c, a, p[(i + 1) % p.length], lebar * (0.55 + r() * 0.75), warna, r); });
}
/** Ambil hanya sudut poligon yang sudah diurai rapat. */
export function sudutSaja(p: Titik[]): Titik[] {
  return p.filter((b, i) => {
    const [a, d] = [p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]];
    const x = Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.atan2(d[1] - b[1], d[0] - b[0]);
    return Math.abs(Math.atan2(Math.sin(x), Math.cos(x))) > 0.05;
  });
}
export { acak };
