import { rentang } from './cetak';

/* Raster halftone di kanvas: tiap piksel dibandingkan dengan pola titik yang diputar, seperti pelat sablon.
   Dihitung sekali per ukuran; animasi cetaknya cukup menggeser clip-path. */

export type Warna = [number, number, number];
export const MERAH: Warna = [255, 61, 31];
export const HITAM: Warna = [13, 12, 11];

type Pelat = {
  warna: Warna;
  /** Sudut layar dalam derajat; dibedakan tiap tinta supaya tidak timbul moire. */
  sudut: number;
  /** Jarak titik dalam piksel kanvas. */
  sel: number;
  tinta: (gelap: number) => number;
  /** Pengali tinta menurut tinggi 0..1, untuk memudarkan foto ke kertas. */
  pudar?: (y: number) => number;
  rata?: boolean;
};

const KOS = Float32Array.from({ length: 1024 }, (_, i) => Math.cos((i / 1024) * Math.PI * 2));

const konteks = (k: HTMLCanvasElement, baca = false) => k.getContext('2d', { willReadFrequently: baca });

export function kanvas(lebar: number, tinggi: number): HTMLCanvasElement {
  const k = document.createElement('canvas');
  k.width = Math.max(1, Math.round(lebar));
  k.height = Math.max(1, Math.round(tinggi));
  return k;
}

export function cetakPelat(sumber: HTMLCanvasElement, tujuan: HTMLCanvasElement, p: Pelat): void {
  const { width: w, height: h } = sumber;
  const asal = konteks(sumber, true)?.getImageData(0, 0, w, h).data;
  tujuan.width = w;
  tujuan.height = h;
  const c = konteks(tujuan);
  if (!asal || !c) return;
  const terang = new Uint8Array(w * h);
  const histogram = new Uint32Array(256);
  for (let i = 0; i < terang.length; i++) {
    const l = (asal[i * 4] * 77 + asal[i * 4 + 1] * 151 + asal[i * 4 + 2] * 28) >> 8;
    terang[i] = l;
    histogram[l]++;
  }
  const [a, b] = p.rata ? rentang(histogram) : [0, 255];
  const tabel = Float32Array.from({ length: 256 }, (_, l) => p.tinta(1 - Math.min(1, Math.max(0, (l - a) / (b - a)))));
  const hasil = c.createImageData(w, h);
  const isi = hasil.data;
  const rad = (p.sudut * Math.PI) / 180;
  const kx = (Math.cos(rad) * 1024) / p.sel;
  const ky = (Math.sin(rad) * 1024) / p.sel;
  const geser = 1 << 20; // supaya indeks tidak pernah negatif
  for (let y = 0, i = 0; y < h; y++) {
    const pudar = p.pudar ? p.pudar(y / h) : 1;
    for (let x = 0; x < w; x++, i++) {
      const v = tabel[terang[i]] * pudar;
      if (v <= 0.02) continue;
      const u = (x * kx + y * ky + geser) & 1023;
      const s = (y * kx - x * ky + geser) & 1023;
      const ambang = 0.5 + 0.25 * (KOS[u] + KOS[s]);
      const t = (v * 1.16 - 0.08 - ambang) * 4 + 0.5;
      if (t <= 0) continue;
      const j = i * 4;
      isi[j] = p.warna[0];
      isi[j + 1] = p.warna[1];
      isi[j + 2] = p.warna[2];
      isi[j + 3] = t >= 1 ? 255 : t * 255;
    }
  }
  c.putImageData(hasil, 0, 0);
}

export async function muatFoto(src: string): Promise<HTMLImageElement | null> {
  const g = new Image();
  g.src = src;
  try { await g.decode(); return g; } catch { return null; }
}

/** Foto dipotong memenuhi bidang; titik fokus sedikit di atas tengah karena wajah biasanya di sana. */
export function sumberFoto(g: HTMLImageElement, w: number, h: number, bidang = h): HTMLCanvasElement {
  const k = kanvas(w, h);
  const c = konteks(k, true);
  if (!c) return k;
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  const s = Math.max(w / g.naturalWidth, bidang / g.naturalHeight);
  const lw = g.naturalWidth * s;
  const lh = g.naturalHeight * s;
  c.save();
  c.beginPath();
  c.rect(0, 0, w, bidang);
  c.clip();
  c.drawImage(g, (w - lw) / 2, (bidang - lh) * 0.14, lw, lh);
  c.restore();
  return k;
}

/** Pengganti foto: lingkaran bergradasi dengan inisial berlubang di tengahnya. */
export async function sumberInisial(huruf: string, w: number, h: number, x: number, y: number, r: number, arah: 1 | -1): Promise<HTMLCanvasElement> {
  const k = kanvas(w, h);
  const c = konteks(k, true);
  if (!c) return k;
  try { await document.fonts.load('400 40px "SN Anton"', huruf); } catch { /* huruf cadangan tetap terbaca */ }
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, y - r * arah, 0, y + r * arah);
  g.addColorStop(0, '#000');
  g.addColorStop(0.45, '#1c1c1c');
  g.addColorStop(1, '#c4c4c4');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#fff';
  c.font = `400 ${r * 1.25}px "SN Anton", Impact, sans-serif`;
  c.textAlign = 'center';
  const m = c.measureText(huruf);
  c.fillText(huruf, x, y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  return k;
}
