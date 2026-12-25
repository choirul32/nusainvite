import { TANAH, type Cetak, type Susunan, type Ukiran } from './mesin';

/* Cadangan tanpa WebGL: ukiran yang sama dihitung di CPU, lebih kecil dan tanpa bayangan jatuh. Papan rata dan
   ukiran jadi masing-masing dihitung sekali, lalu gerakannya cukup menumpuk keduanya. */

const SKALA = 0.8;
const jepit = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

function kecil(k: HTMLCanvasElement, w: number, h: number): Uint8ClampedArray {
  const s = document.createElement('canvas'); s.width = w; s.height = h;
  const c = s.getContext('2d', { willReadFrequently: true });
  c?.drawImage(k, 0, 0, w, h);
  return c?.getImageData(0, 0, w, h).data ?? new Uint8ClampedArray(w * h * 4);
}

/** Rata-rata tetangga lewat dua kali kabur kotak. */
function kabur(a: Float32Array, w: number, h: number, r: number): Float32Array {
  const sapu = (m: Float32Array, n: number, k: number, langkah: number, lompat: number) => {
    const o = new Float32Array(m.length);
    for (let j = 0; j < k; j++) { let s = 0; const d = j * lompat; for (let i = -r; i <= r; i++) s += m[d + Math.min(n - 1, Math.max(0, i)) * langkah]; for (let i = 0; i < n; i++) { o[d + i * langkah] = s / (2 * r + 1); s += m[d + Math.min(n - 1, i + r + 1) * langkah] - m[d + Math.max(0, i - r) * langkah]; } }
    return o;
  };
  return sapu(sapu(a, w, h, 1, w), h, w, w, 1);
}

export class BengkelManual {
  private serat: Uint8ClampedArray;
  constructor(kayu: HTMLImageElement) { const k = document.createElement('canvas'); k.width = k.height = 512; k.getContext('2d')?.drawImage(kayu, 0, 0, 512, 512); this.serat = kecil(k, 512, 512); }
  readonly mati = false;

  private hitung(s: Susunan, lx: number, jadi: boolean, utuh: boolean): HTMLCanvasElement {
    const [w, h] = [Math.max(1, Math.round(s.w * SKALA)), Math.max(1, Math.round(s.h * SKALA))];
    const [T, C] = [kecil(s.tinggi, w, h), kecil(s.cat, w, h)];
    const a = new Float32Array(w * h);
    for (let i = 0; i < a.length; i++) a[i] = T[i * 4] / 255;
    const rata = kabur(a, w, h, 9);
    const k = document.createElement('canvas'); k.width = w; k.height = h;
    const c = k.getContext('2d');
    if (!c) return k;
    const o = c.createImageData(w, h);
    const tebal = (s.rupa.tebal ?? 15) * SKALA;
    const tanah = s.rupa.tanah ? TANAH[s.rupa.tanah] : [0, 0, 0, 0];
    const geser = Math.round((s.rupa.serat ?? 0) * 91);
    const pucat = s.rupa.kayu === 'muda' || !jadi || utuh ? 0.55 : 0;
    const p = 1 / Math.hypot(lx, 0.5, 0.72);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const t = utuh ? 1 : a[i];
      const gx = (a[y * w + Math.min(w - 1, x + 1)] - a[y * w + Math.max(0, x - 1)]) / 2;
      const gy = (a[Math.min(h - 1, y + 1) * w + x] - a[Math.max(0, y - 1) * w + x]) / 2;
      const [nx, ny] = utuh ? [0, 0] : [-gx * tebal, -gy * tebal];
      const jatuh = Math.max(0, (nx * lx + ny * -0.5 + 0.72) * p) / Math.hypot(nx, ny, 1) / (0.72 * p);
      const ao = utuh ? 1 : Math.max(0.3, Math.min(1.08, 1.05 - (rata[i] - a[i]) * 2));
      const f = (((y + geser) & 511) * 512 + ((x + geser + Math.round(t * 10)) & 511)) * 4;
      let [r, g, b] = [this.serat[f] * 0.86, this.serat[f + 1] * 0.92, this.serat[f + 2] * 1.3 + 14];
      r += (222 - r) * pucat; g += (180 - g) * pucat; b += (124 - b) * pucat;
      if (s.rupa.kayu === 'tua') { r *= 0.6; g *= 0.5; b *= 0.46; }
      const q = i * 4;
      if (jadi && !utuh) {
        const gelap = 0.46 + 0.62 * jepit(t / 0.62); r *= gelap; g *= gelap; b *= gelap;
        const l = jepit(1 - (t - 0.04) / 0.3) * tanah[3]; r += (tanah[0] * 255 - r) * l; g += (tanah[1] * 255 - g) * l; b += (tanah[2] * 255 - b) * l;
        const [me, mg, mb] = [C[q] / 255, C[q + 1] / 255, C[q + 2] / 255];
        const kapur = Math.min(me, mg, mb);
        const cat = (n: number, R: number, G: number, B: number) => { r += (R - r) * n; g += (G - g) * n; b += (B - b) * n; };
        cat((mg - kapur) * 0.75, 102, 17, 12); cat((mb - kapur) * 0.75, 31, 61, 32); cat((me - kapur) * 0.88, 105 + 105 * t, 62 + 98 * t, 20 + 58 * t); cat(kapur, 243, 233, 212);
      }
      const muka = (utuh && Math.hypot(gx, gy) > 0.09 ? 0.72 : 1) * (0.42 * ao + 0.58 * Math.min(1.7, jatuh)) * 1.04;
      o.data[q] = r * muka; o.data[q + 1] = g * muka; o.data[q + 2] = b * muka; o.data[q + 3] = C[q + 3];
    }
    c.putImageData(o, 0, 0);
    return k;
  }

  siapkan(s: Susunan): Ukiran {
    let simpan = new Map<string, HTMLCanvasElement>();
    let topeng: HTMLCanvasElement | null = null;
    const ambil = (lx: number, jadi: boolean, utuh: boolean) => { const n = `${lx > 0}${jadi}${utuh}`; let k = simpan.get(n); if (!k) { k = this.hitung(s, lx, jadi, utuh); simpan.set(n, k); } return k; };
    return {
      topeng: (el) => { topeng = el; }, perbarui: () => { simpan = new Map(); }, lepas: () => { simpan.clear(); },
      cetak: (ke, titik, o: Cetak = {}) => {
        const [w, h] = [Math.round(s.w * titik), Math.round(s.h * titik)];
        if (ke.width !== w || ke.height !== h) { ke.width = w; ke.height = h; }
        const c = ke.getContext('2d');
        if (!c) return;
        const lx = (o.cahaya?.[0] ?? -0.62) > 0 ? 0.62 : -0.62;
        const jadi = o.jadi ?? 1;
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h);
        if (jadi < 1) c.drawImage(ambil(lx, false, false), 0, 0, w, h);
        if (jadi > 0) { c.globalAlpha = jadi; c.drawImage(ambil(lx, true, false), 0, 0, w, h); c.globalAlpha = 1; }
        const m = o.pahat ?? (topeng ? -1 : 1);
        if (m >= 1) return;
        if (m >= 0) { c.globalAlpha = 1 - m; c.drawImage(ambil(-0.62, false, true), 0, 0, w, h); c.globalAlpha = 1; return; }
        /* Yang sudah dipahat dilubangi dari papan utuh, lalu papannya ditaruh di atas. */
        const t = document.createElement('canvas'); t.width = w; t.height = h;
        const d = t.getContext('2d');
        if (!d || !topeng) return;
        d.drawImage(ambil(-0.62, false, true), 0, 0, w, h); d.globalCompositeOperation = 'destination-out'; d.drawImage(alfa(topeng), 0, 0, w, h);
        c.drawImage(t, 0, 0);
      },
    };
  }
}

/** Topeng putih di atas hitam menjadi bening. */
function alfa(k: HTMLCanvasElement): HTMLCanvasElement {
  const o = document.createElement('canvas'); o.width = k.width; o.height = k.height;
  const c = o.getContext('2d');
  if (!c) return o;
  c.drawImage(k, 0, 0);
  const d = c.getImageData(0, 0, o.width, o.height);
  for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i];
  c.putImageData(d, 0, 0);
  return o;
}
