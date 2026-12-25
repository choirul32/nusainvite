/* Kotoran di atas lukisan: pernis yang menguning, kabut debu, noda, dan retak halus. Lukisan bersihnya ada di elemen lain
   di bawahnya; kapas menghapus lapisan ini. Dipakai lukisan kecil, permainan, dan pembuka tanpa WebGL. */
export const acak = (benih: number) => { let s = benih * 7919 + 17; return () => { s = (s * 16807) % 2147483647; return (s & 0xfffff) / 0x100000; }; };
export const kanvas = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.round(w)); k.height = Math.max(1, Math.round(h)); return k; };
export const rapat = () => Math.min(2, window.devicePixelRatio || 1);

/** Gambar versi kusam `gambar` memenuhi kanvas (w x h px CSS, skala s). */
export function kusamkan(c: CanvasRenderingContext2D, gambar: CanvasImageSource, w: number, h: number, benih: number): void {
  const r = acak(benih);
  c.save();
  c.globalCompositeOperation = 'source-over'; c.drawImage(gambar, 0, 0, w, h);
  c.globalCompositeOperation = 'saturation'; c.globalAlpha = 0.72; c.fillStyle = '#8a8078'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'multiply'; c.globalAlpha = 1; c.fillStyle = '#b98a48'; c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(74,50,20,.46)'; c.fillRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) {
    const [x, y, u] = [r() * w, r() * h, (0.12 + r() * 0.3) * Math.max(w, h)];
    const g = c.createRadialGradient(x, y, 0, x, y, u);
    g.addColorStop(0, i % 3 ? 'rgba(36,22,8,.26)' : 'rgba(168,128,66,.2)'); g.addColorStop(1, 'rgba(60,40,16,0)');
    c.fillStyle = g; c.fillRect(x - u, y - u, u * 2, u * 2);
  }
  retak(c, w, h, Math.round((w * h) / 5200));
  for (let i = 0; i < (w * h) / 420; i++) { c.fillStyle = i % 4 ? 'rgba(20,12,4,.34)' : 'rgba(214,186,132,.3)'; const u = 0.4 + r() * 1.1; c.fillRect(r() * w, r() * h, u, u); }
  c.restore();
}

/** Garis retak pendek yang patah-patah. */
export function retak(c: CanvasRenderingContext2D, w: number, h: number, jumlah: number): void {
  c.lineWidth = 0.7;
  for (const [warna, geser] of [['rgba(18,10,3,.42)', 0], ['rgba(226,196,140,.13)', 0.9]] as const) {
    const q = acak(41);
    c.strokeStyle = warna; c.beginPath();
    for (let i = 0; i < jumlah; i++) {
      let [x, y, a] = [q() * w, q() * h, q() * 6.3];
      c.moveTo(x + geser, y + geser);
      for (let k = 0; k < 7; k++) { a += (q() - 0.5) * 1.5; x += Math.cos(a) * 9; y += Math.sin(a) * 9; c.lineTo(x + geser, y + geser); }
    }
    c.stroke();
  }
}

/** Sentuhan kapas: bulat lembut dengan tepi berserat. */
let dab: HTMLCanvasElement | null = null;
export function sentuhan(): HTMLCanvasElement {
  if (dab) return dab;
  dab = kanvas(96, 96);
  const c = dab.getContext('2d');
  if (!c) return dab;
  const r = acak(5);
  for (let i = 0; i < 90; i++) {
    const [a, j] = [r() * 6.3, r() ** 0.6 * 30]; const [x, y, u] = [48 + Math.cos(a) * j, 48 + Math.sin(a) * j * 0.82, 7 + r() * 11];
    const g = c.createRadialGradient(x, y, 0, x, y, u);
    g.addColorStop(0, 'rgba(0,0,0,.2)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - u, y - u, u * 2, u * 2);
  }
  return dab;
}

const [K, B] = [12, 15];
/** Satu lukisan kotor yang bisa dibersihkan. `el` hanya berisi kotorannya. */
export class Pemulih {
  private readonly c: CanvasRenderingContext2D;
  private readonly petak = new Uint8Array(K * B);
  private banyak = 0;
  readonly w: number;
  readonly h: number;
  constructor(el: HTMLCanvasElement, gambar: CanvasImageSource, w: number, h: number, benih = 1) {
    this.w = w; this.h = h;
    const s = rapat();
    el.width = Math.round(w * s); el.height = Math.round(h * s);
    const c = el.getContext('2d');
    if (!c) throw new Error('tanpa kanvas');
    this.c = c; c.scale(s, s); kusamkan(c, gambar, w, h, benih);
  }
  /** Bagian yang sudah bersih, 0 sampai 1. */
  get luas() { return this.banyak / (K * B); }
  usap(x: number, y: number, r: number, kuat = 0.62) {
    const { c } = this; const d = sentuhan();
    /* Kotoran yang larut terdorong ke tepi usapan. */
    c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.05; c.drawImage(d, x - r * 1.9, y - r * 1.9, r * 3.8, r * 3.8);
    c.globalCompositeOperation = 'destination-out'; c.globalAlpha = kuat; c.drawImage(d, x - r * 1.4, y - r * 1.4, r * 2.8, r * 2.8);
    c.globalAlpha = 1;
    const [sx, sy] = [this.w / K, this.h / B];
    for (let j = Math.max(0, Math.floor((y - r * 0.8) / sy)); j <= Math.min(B - 1, (y + r * 0.8) / sy); j++) for (let i = Math.max(0, Math.floor((x - r * 0.8) / sx)); i <= Math.min(K - 1, (x + r * 0.8) / sx); i++) if (!this.petak[j * K + i]) { this.petak[j * K + i] = 1; this.banyak++; }
  }
  garis(x0: number, y0: number, x1: number, y1: number, r: number, kuat?: number) {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r * 0.3)));
    for (let i = 1; i <= n; i++) this.usap(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r, kuat);
  }
  bersih() { this.c.clearRect(0, 0, this.w, this.h); this.banyak = K * B; this.petak.fill(1); }
}

/** Jalur kapas berliku dari atas ke bawah, 0 sampai 1. */
export const jalurSapu = (p: number, w: number, h: number, lajur: number): [number, number] => {
  const t = p * lajur; const k = Math.min(lajur - 1, Math.floor(t)); const f = t - k;
  return [w * (0.04 + 0.92 * (k % 2 ? 1 - f : f)), h * ((k + 0.32 + f * 0.5) / lajur)];
};
