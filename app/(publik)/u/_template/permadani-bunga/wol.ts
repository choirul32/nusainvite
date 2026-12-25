/* Menggambar benang wol per sel di kanvas: angka, nama tamu, dan pola buatan tamu memakai cara yang sama dengan
   kainnya. Satu sel = satu benang pakan yang melewati satu lungsin, lebarnya dua kali tingginya. */
export type Warna = [number, number, number];
export const WOL = {
  krem: [240, 226, 196], merah: [142, 34, 38], malam: [32, 42, 82], lumut: [82, 102, 52], mustar: [210, 150, 44], mawar: [212, 118, 122], langit: [122, 158, 196], coklat: [74, 44, 32],
} satisfies Record<string, Warna>;

export function acak(benih: number): () => number {
  let a = benih >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rona = ([r, g, b]: Warna, f: number) => `rgb(${Math.min(255, r * f) | 0},${Math.min(255, g * f) | 0},${Math.min(255, b * f) | 0})`;

/** Satu benang; `f` = terang-gelap kecil supaya wolnya tidak rata. Koordinat piksel kanvas. */
export function sel(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, warna: Warna, f = 1): void {
  c.fillStyle = rona(warna, 1.04 * f); c.fillRect(x, y, w, h);
  c.fillStyle = rona(warna, 0.76 * f); c.fillRect(x + w - 1, y, 1, h);
  c.fillStyle = rona(warna, 0.87 * f); c.fillRect(x, y + h - 1, w - 1, 1);
}

/** Ukuran sel dalam piksel kanvas untuk lebar sel `css` (px CSS). */
export function ukuranSel(css: number, dpr: number): [number, number] {
  const w = Math.max(3, Math.round(css * dpr));
  return [w, Math.max(2, Math.round(w / 2))];
}

/** Baris yang bergeser setengah sel, seperti bata. */
export const geserSel = (baris: number, w: number) => (baris % 2 ? -(w >> 1) : 0);

export type Kisi = { K: number; R: number; isi: Uint8Array };
/** Ubah tulisan menjadi kisi sel (1 = benang huruf). `K` sel lebar dan `R` baris; hurufnya sebesar mungkin dan di tengah. */
export function kisiTeks(baris: string[], huruf: string, K: number, R: number, tebal = 0): Kisi {
  const S = 3;
  const el = document.createElement('canvas');
  const isi = new Uint8Array(K * R);
  el.width = K * 2 * S; el.height = R * S;
  const c = el.getContext('2d', { willReadFrequently: true });
  if (!c) return { K, R, isi };
  c.font = huruf.replace('{u}', '100');
  const lebar = Math.max(1, ...baris.map((x) => c.measureText(x).width)) / 100;
  const u = Math.min((el.width * 0.98) / lebar, el.height / baris.length / 1.02);
  c.font = huruf.replace('{u}', u.toFixed(1));
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = tebal * S;
  const langkah = Math.min(el.height / baris.length, u * 1.04);
  const y0 = (el.height - langkah * baris.length) / 2;
  baris.forEach((x, i) => { const y = y0 + langkah * (i + 0.5) + u * 0.27; c.fillText(x, el.width / 2, y); if (tebal) c.strokeText(x, el.width / 2, y); });
  const d = c.getImageData(0, 0, el.width, el.height).data;
  for (let r = 0; r < R; r++) for (let k = 0; k < K; k++) {
    /* Baris ganjil bergeser setengah sel, jadi contohnya ikut digeser. */
    const x0 = Math.max(0, k * 2 * S - (r % 2 ? S : 0));
    let n = 0;
    for (let b = 0; b < S; b++) for (let a = 0; a < 2 * S; a++) n += d[((r * S + b) * el.width + Math.min(el.width - 1, x0 + a)) * 4 + 3];
    isi[r * K + k] = n / (2 * S * S) > 118 ? 1 : 0;
  }
  return { K, R, isi };
}

/** Lis ketupat setinggi tujuh baris untuk tepi atas dan bawah papan nama. */
export function ketupat(k: number, r: number): 0 | 1 | 2 {
  const d = Math.abs((k % 8) - 4) + Math.abs(r - 3);
  return d <= 1 ? 2 : d === 3 || d === 4 ? 1 : 0;
}
