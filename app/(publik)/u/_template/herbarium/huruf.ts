import { SERPIH } from './aset.ts';

/* Huruf dari bunga pres: titik disebar rapat di dalam bentuk huruf, tiap titik satu bunga kecil. Benih sama = susunan sama. */
export type Butir = { x: number; y: number; /** Jenis bunga (0-8). */ k: number; r: number; u: number };
/** Warna yang bersebelahan dibuat bergerombol: tiap daerah punya bunga utamanya sendiri. */
const RAMAI = [2, 4, 7, 0, 2, 4, 1, 7, 6, 2, 4, 7];
/** Khusus nama: biru, ungu, dan merah tua lebih banyak, kuning hanya aksen, supaya hurufnya tetap terbaca. */
export const NILA = [2, 7, 4, 2, 0, 7, 2, 4, 7, 2, 4, 3];

export function acak(benih: number) {
  let s = benih >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Sebar bunga di piksel yang terisi pada `alfa` (l x t). `jarak` = jarak antar bunga. */
export function sebar(alfa: (x: number, y: number) => number, l: number, t: number, jarak: number, benih = 7, warna = RAMAI): Butir[] {
  const r = acak(benih);
  const sel = jarak / 1.42;
  const [kol, bar] = [Math.ceil(l / sel), Math.ceil(t / sel)];
  const isi = new Int32Array(kol * bar).fill(-1);
  const o: Butir[] = [];
  for (let putar = 0; putar < 5; putar++) {
    for (let j = 0; j < bar; j++) for (let i = 0; i < kol; i++) {
      const x = (i + r()) * sel; const y = (j + r()) * sel;
      if (x >= l || y >= t || alfa(x, y) < 0.5) continue;
      let bebas = true;
      for (let b = Math.max(0, j - 2); b <= Math.min(bar - 1, j + 2) && bebas; b++) for (let a = Math.max(0, i - 2); a <= Math.min(kol - 1, i + 2); a++) { const q = isi[b * kol + a]; if (q >= 0 && Math.hypot(o[q].x - x, o[q].y - y) < jarak) { bebas = false; break; } }
      if (!bebas) continue;
      isi[j * kol + i] = o.length;
      const daerah = Math.floor(Math.abs(Math.sin(Math.floor(x / (jarak * 6)) * 12.99 + Math.floor(y / (jarak * 5)) * 78.2) * 43758.5)) % warna.length;
      o.push({ x, y, k: r() < 0.72 ? warna[daerah] : warna[Math.floor(r() * warna.length)], r: r() * 6.283, u: 0.8 + r() * 0.5 });
    }
  }
  return o;
}

let gambar: Promise<HTMLImageElement> | null = null;
export function serpih(): Promise<HTMLImageElement> {
  gambar ??= (async () => { const im = new Image(); im.src = SERPIH; await im.decode(); return im; })();
  return gambar;
}

/** Satu bunga kecil berukuran `u` px di (x, y). */
export function tabur(c: CanvasRenderingContext2D, im: HTMLImageElement, k: number, x: number, y: number, u: number, sudut: number, skala: number) {
  const [a, b] = [Math.cos(sudut) * skala, Math.sin(sudut) * skala];
  c.setTransform(a, b, -b, a, x * skala, y * skala);
  c.drawImage(im, k * 64, 0, 64, 64, -u / 2, -u / 2, u, u);
}

/** Sebar bunga di dalam teks yang digambar `tulis` pada kanvas l x t. */
export function sebarTeks(tulis: (c: CanvasRenderingContext2D) => void, l: number, t: number, jarak: number, benih?: number, warna?: number[]): Butir[] {
  const k = document.createElement('canvas'); k.width = Math.ceil(l); k.height = Math.ceil(t);
  const c = k.getContext('2d', { willReadFrequently: true });
  if (!c || !k.width || !k.height) return [];
  tulis(c);
  const d = c.getImageData(0, 0, k.width, k.height).data;
  return sebar((x, y) => d[((y | 0) * k.width + (x | 0)) * 4 + 3] / 255, k.width, k.height, jarak, benih, warna);
}
