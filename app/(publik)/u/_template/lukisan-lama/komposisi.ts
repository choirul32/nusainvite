import { LATAR, RANGKAI, RUMPUN } from './aset';
import { kanvas } from './kusam';

/* Lukisan pembuka disusun dari latar sampul dan empat rumpun di tengahnya, persis di letak yang dipakai sampul.css sebagai
   awal gerak. Karena itu kanvasnya bisa diganti elemen biasa tanpa terlihat, lalu rumpunnya menyibak. */
const muat = (src: string) => { const im = new Image(); im.src = src; return im.decode().then(() => im); };
export const muatKomposisi = () => Promise.all([LATAR, ...RUMPUN].map((x) => muat(x.src)));

/** Pembesaran latar sampul supaya memenuhi layar pembuka. */
export const besar = (h: number, tinggiLatar: number) => (tinggiLatar > 0 ? h / tinggiLatar : 1);

export function susunLukisan([latar, ...rumpun]: HTMLImageElement[], w: number, h: number, tinggiLatar: number, d: number): HTMLCanvasElement {
  const k = kanvas(w * d, h * d);
  const c = k.getContext('2d');
  if (!c) return k;
  c.scale(d, d); c.fillStyle = '#140b05'; c.fillRect(0, 0, w, h);
  /* object-fit: cover, object-position: 50% 100%, lalu scale() dari tepi atas. */
  const z = besar(h, tinggiLatar); const f = Math.max(w / LATAR.w, tinggiLatar / LATAR.h);
  const [lw, lh] = [LATAR.w * f * z, LATAR.h * f * z];
  c.drawImage(latar, (w - lw) / 2, h - lh, lw, lh);
  c.shadowColor = 'rgba(8,4,1,.75)'; c.shadowBlur = 16 * d; c.shadowOffsetY = 7 * d;
  for (const { i, x0, y0, t0, r0 } of RANGKAI) {
    const g = RUMPUN[i]; const t = (t0 * h) / 100; const l = (t * g.w) / g.h;
    c.save(); c.translate(w / 2 + (x0 * h) / 100, h / 2 + (y0 * h) / 100); c.rotate((r0 * Math.PI) / 180); c.drawImage(rumpun[i], -l / 2, -t / 2, l, t); c.restore();
  }
  return k;
}
