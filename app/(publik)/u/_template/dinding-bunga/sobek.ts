import { MOTIF, type Kode } from './motif.ts';

/* Bentuk sobekan kertas dinding. Satu hitungan dipakai pembuka (lembar yang dikelupas), sampul, dan bingkai foto,
   jadi sisa kertasnya tidak bergeser saat pembuka memudar. Benih sama = sobekan sama. */

/** Lubang di kertas: jarak tepinya dari tepi kotak, px. */
export type Lubang = { kiri: number; kanan: number; atas: number; bawah: number; benih: number; /** Besar koyakan, 1 = biasa. */ kasar?: number };
/** `jarak` > 0 = kertas masih menempel; `serat` = lebar tepi putih berserat. Satu nilai tiap px. */
export type Medan = { w: number; h: number; jarak: Float32Array; serat: Float32Array };

export function acak(benih: number) {
  let a = (benih * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Derau kisi tanpa penghalusan: tepinya patah-patah bersudut, seperti kertas tebal yang koyak. */
function kisi(w: number, h: number, l: number, r: () => number) {
  const k = Math.ceil(w / l) + 2;
  const v = Float32Array.from({ length: k * (Math.ceil(h / l) + 2) }, () => r() - 0.5);
  return (x: number, y: number) => {
    /* Dipanggil jutaan kali: sengaja tanpa larik sementara. */
    const a = x / l;
    const b = y / l;
    const i = a | 0;
    const j = b | 0;
    const fx = a - i;
    const fy = b - j;
    const p = j * k + i;
    const t = v[p] + (v[p + 1] - v[p]) * fx;
    return t + (v[p + k] + (v[p + k + 1] - v[p + k]) * fx - t) * fy;
  };
}

export function medan(w: number, h: number, l: Lubang): Medan {
  const r = acak(l.benih);
  const s = l.kasar ?? 1;
  /* Di luar jangkauan derau, hasilnya sudah pasti: lubang penuh atau kertas penuh. */
  const jauh = 47 * s + 16;
  const [besar, sedang, kecil, halus, pita] = [150, 44, 13, 4, 21].map((u) => kisi(w, h, u, r));
  const [p0, p1, p2, p3] = Array.from({ length: 4 }, () => (20 + r() * 58) * s);
  const [jarak, serat] = [new Float32Array(w * h), new Float32Array(w * h)];
  for (let y = 0; y < h; y++) {
    const a = y - l.atas;
    const b = h - l.bawah - y;
    for (let x = 0; x < w; x++) {
      const c = x - l.kiri;
      const d = w - l.kanan - x;
      let v = -Math.min(a, b, c, d, Math.min(a + c - p0, a + d - p1, b + c - p2, b + d - p3) * 0.7);
      if (v < jauh && v > -jauh) {
        const u = halus(x, y);
        v += (besar(x, y) * 58 + sedang(x, y) * 26 + kecil(x, y) * 8) * s + u * 2.6;
        const p = pita(x, y) + 0.5;
        serat[y * w + x] = 1.6 + p * p * 9 + (u + 0.5) * 2;
      }
      jarak[y * w + x] = v;
    }
  }
  return { w, h, jarak, serat };
}

const kanvas = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };
/** Topeng bening: `inti` = kertas beserta tepi putihnya, `cetak` = bagian yang masih bergambar. */
function topeng(m: Medan, jenis: 'inti' | 'cetak'): HTMLCanvasElement {
  const k = kanvas(m.w, m.h);
  const c = k.getContext('2d');
  if (!c) return k;
  const d = c.createImageData(m.w, m.h);
  for (let i = 0; i < m.jarak.length; i++) d.data[i * 4 + 3] = Math.max(0, Math.min(1, m.jarak[i] - (jenis === 'cetak' ? m.serat[i] : 0) + 0.5)) * 255;
  c.putImageData(d, 0, 0);
  return k;
}
/** Peta jarak dan serat untuk kartu grafis (lihat kupas.ts). */
export function petaJarak(m: Medan): Uint8Array {
  const d = new Uint8Array(m.w * m.h * 4);
  for (let i = 0; i < m.jarak.length; i++) { d[i * 4] = Math.max(0, Math.min(255, 128 + m.jarak[i] * 6)); d[i * 4 + 1] = Math.min(255, m.serat[i] * 16); d[i * 4 + 3] = 255; }
  return d;
}

const gambar = new Map<string, Promise<HTMLImageElement>>();
export function muat(src: string): Promise<HTMLImageElement> {
  let p = gambar.get(src);
  if (!p) {
    p = new Promise((ya, tidak) => { const i = new Image(); i.onload = () => ya(i); i.onerror = tidak; i.src = src; });
    p.catch(() => gambar.delete(src));
    gambar.set(src, p);
  }
  return p;
}
export const ubin = (k: Kode) => `/dinding-bunga/d-${k}.webp`;
/** Ubin selalu ditengahkan mendatar, sama dengan `background-position: 50% 0` di CSS. */
export const asalUbin = (k: Kode, w: number) => (w - MOTIF[k].w) / 2;

export function isiMotif(c: CanvasRenderingContext2D, k: Kode, im: HTMLImageElement, w: number, h: number) {
  const p = c.createPattern(im, 'repeat');
  if (!p) return;
  const f = MOTIF[k].w / im.width;
  p.setTransform(new DOMMatrix().translate(asalUbin(k, w), 0).scale(f, MOTIF[k].h / im.height));
  c.fillStyle = p; c.fillRect(0, 0, w, h);
}

/** Lukis sisa satu lapis kertas dalam tiga langkah yang bisa dicicil: tepi putih berserat, bayangannya, lalu cetakannya. */
export function lukisSisa(c: CanvasRenderingContext2D, ambil: () => Medan, k: Kode, im: HTMLImageElement, D: number): (() => void)[] {
  let inti: HTMLCanvasElement;
  const lapis = (jenis: 'inti' | 'cetak', isi: (x: CanvasRenderingContext2D, m: Medan) => void) => {
    const m = ambil();
    const t = kanvas(Math.round(m.w * D), Math.round(m.h * D));
    const x = t.getContext('2d');
    if (!x) return t;
    x.setTransform(D, 0, 0, D, 0, 0);
    isi(x, m);
    x.globalCompositeOperation = 'destination-in'; x.imageSmoothingQuality = 'high';
    x.drawImage(topeng(m, jenis), 0, 0, m.w, m.h);
    return t;
  };
  return [
    () => { inti = lapis('inti', (x, m) => { x.fillStyle = '#f7efdd'; x.fillRect(0, 0, m.w, m.h); }); },
    () => {
      const m = ambil();
      c.save();
      c.shadowColor = '#2a1a0c8c'; c.shadowBlur = 13 * D; c.shadowOffsetX = 3 * D; c.shadowOffsetY = 6 * D;
      c.drawImage(inti, 0, 0, m.w, m.h);
      c.shadowColor = '#2a1a0c66'; c.shadowBlur = 2.5 * D; c.shadowOffsetX = D; c.shadowOffsetY = 1.5 * D;
      c.drawImage(inti, 0, 0, m.w, m.h);
      c.restore();
    },
    () => { const m = ambil(); c.drawImage(lapis('cetak', (x) => isiMotif(x, k, im, m.w, m.h)), 0, 0, m.w, m.h); },
  ];
}
