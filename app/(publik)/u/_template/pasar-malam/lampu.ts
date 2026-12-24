/* Mesin lampu bohlam di kanvas. Tiap lampu digambar sekali saat gilirannya menyala; setelah semuanya
   menyala tidak ada bingkai yang berjalan lagi. Kerlip dilakukan CSS lewat opacity. */

export type Bohlam = { x: number; y: number; /** Garis tengah (px). */ u: number; /** Warna 0-4. */ w: number; /** Giliran menyala (ms). */ t: number };
export type Susun = (l: number, t: number) => Bohlam[];
type Dasar = (c: CanvasRenderingContext2D, l: number, t: number) => void;

const WARNA = ['#ffcf6b', '#ff7161', '#5fe3d1', '#ff97c4', '#fff0c0'];
const cap: HTMLCanvasElement[] = [];
function pendar(w: number): HTMLCanvasElement {
  if (cap[w]) return cap[w];
  const c = document.createElement('canvas');
  c.width = 72; c.height = 72;
  const g = c.getContext('2d');
  if (g) {
    const r = g.createRadialGradient(36, 36, 0, 36, 36, 36);
    r.addColorStop(0, '#fffef6'); r.addColorStop(0.13, '#fff8dc'); r.addColorStop(0.22, WARNA[w]); r.addColorStop(0.36, `${WARNA[w]}66`); r.addColorStop(1, `${WARNA[w]}00`);
    g.fillStyle = r; g.fillRect(0, 0, 72, 72);
  }
  cap[w] = c;
  return c;
}

export class Lampu {
  private c: CanvasRenderingContext2D | null;
  private isi: Bohlam[] = [];
  private n = 0;
  private awal = 0;
  private bingkai = 0;
  private f = 1;
  private keadaan: 'padam' | 'jalan' | 'nyala' = 'padam';
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, private susun: Susun, private dasar?: Dasar) {
    this.c = kanvas.getContext('2d');
    this.ro = new ResizeObserver(() => this.ukur());
    this.ro.observe(kanvas);
    this.ukur();
  }

  private ukur() {
    const [l, t] = [this.kanvas.clientWidth, this.kanvas.clientHeight];
    this.f = Math.min(2, window.devicePixelRatio || 1);
    this.kanvas.width = Math.round(l * this.f); this.kanvas.height = Math.round(t * this.f);
    this.isi = l && t ? this.susun(l, t).sort((a, b) => a.t - b.t) : [];
    const c = this.c;
    if (!c) return;
    c.setTransform(this.f, 0, 0, this.f, 0, 0);
    this.dasar?.(c, l, t);
    for (const b of this.isi) {
      c.fillStyle = '#2a1a30'; c.beginPath(); c.arc(b.x, b.y, b.u * 0.62, 0, 6.3); c.fill();
      c.fillStyle = '#a08f9a'; c.beginPath(); c.arc(b.x, b.y, b.u * 0.42, 0, 6.3); c.fill();
    }
    this.n = 0;
    if (this.keadaan === 'nyala') this.sampai(Infinity);
  }

  private sampai(ms: number) {
    const c = this.c;
    if (!c) return;
    c.globalCompositeOperation = 'lighter';
    for (; this.n < this.isi.length && this.isi[this.n].t <= ms; this.n++) {
      const b = this.isi[this.n];
      const w = b.u * 4.2;
      c.drawImage(pendar(b.w), b.x - w / 2, b.y - w / 2, w, w);
    }
    c.globalCompositeOperation = 'source-over';
  }

  /** Nyalakan berurutan menurut `t` tiap lampu. */
  nyalakan() {
    if (this.keadaan !== 'padam') return;
    this.keadaan = 'jalan'; this.awal = performance.now();
    const langkah = (kini: number) => {
      this.sampai(kini - this.awal);
      if (this.n < this.isi.length) this.bingkai = requestAnimationFrame(langkah);
      else this.keadaan = 'nyala';
    };
    this.bingkai = requestAnimationFrame(langkah);
  }
  /** Langsung menyala semua (gerak dikurangi, atau dibuka ulang). */
  langsung() { this.keadaan = 'nyala'; this.sampai(Infinity); }
  ulangi() { this.keadaan = 'nyala'; this.ukur(); }
  lepas() { cancelAnimationFrame(this.bingkai); this.ro.disconnect(); }
}

/** Kawat lampu yang menggantung dari satu titik ke titik lain. */
export function kawat(x0: number, y0: number, x1: number, y1: number, kendur: number, jarak: number, u: number, t0: number, lama: number, w = -1): Bohlam[] {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / jarak));
  return Array.from({ length: n + 1 }, (_, i) => {
    const p = i / n;
    return { x: x0 + (x1 - x0) * p, y: y0 + (y1 - y0) * p + kendur * 4 * p * (1 - p), u, w: w < 0 ? i % 5 : w, t: t0 + p * lama };
  });
}

/** Tenda cahaya di langit sampul: kawat dari tiang tengah ke tepi layar. */
export const langit: Susun = (l, t) => {
  const isi: Bohlam[] = [];
  const u = Math.max(3.4, Math.min(5.4, l / 110));
  const j = u * 4.1;
  [[0.03, 0.05, 0.05], [0.13, 0.09, 0.05], [0.235, 0.13, 0.045]].forEach(([y, y1, k], i) => {
    isi.push(...kawat(-10, t * y, l * 0.5, t * y1, t * k, j, u * (1 - i * 0.13), 200 + i * 260, 900), ...kawat(l + 10, t * y, l * 0.5, t * y1, t * k, j, u * (1 - i * 0.13), 200 + i * 260, 900));
  });
  return isi;
};

/** Titik lampu di dalam huruf sebuah nama. Ukuran huruf menyesuaikan lebar papan. */
export function susunNama(baris: string[], huruf: string, lama: number) {
  const ukur = (c: CanvasRenderingContext2D, l: number, t: number) => {
    let u = Math.min(88, (t * 0.84) / Math.max(1, baris.length * 0.98));
    const pasang = () => { c.font = `400 ${u}px ${huruf}`; };
    pasang();
    while (u > 18 && baris.some((b) => c.measureText(b).width > l - 40)) { u -= 1; pasang(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    return u;
  };
  const tulis = (c: CanvasRenderingContext2D, l: number, t: number, u: number, cara: 'fillText' | 'strokeText') => baris.forEach((b, i) => c[cara](b, l / 2, t / 2 + (i - (baris.length - 1) / 2) * u * 1.02 + u * 0.04));
  const dasar: Dasar = (c, l, t) => {
    const u = ukur(c, l, t);
    c.lineJoin = 'round';
    c.strokeStyle = '#1a0a26'; c.lineWidth = u * 0.16; tulis(c, l, t, u, 'strokeText');
    c.strokeStyle = '#e8b04a'; c.lineWidth = u * 0.075; tulis(c, l, t, u, 'strokeText');
    c.fillStyle = '#b02a45'; tulis(c, l, t, u, 'fillText');
  };
  const susun: Susun = (l, t) => {
    const k = document.createElement('canvas');
    k.width = Math.round(l); k.height = Math.round(t);
    const c = k.getContext('2d', { willReadFrequently: true });
    if (!c) return [];
    const u = ukur(c, l, t);
    tulis(c, l, t, u, 'fillText');
    const d = c.getImageData(0, 0, k.width, k.height).data;
    const isi = (x: number, y: number) => d[(Math.round(y) * k.width + Math.round(x)) * 4 + 3] > 120;
    const j = Math.max(3.6, u / 10.5);
    const s = j * 0.3;
    const titik: Bohlam[] = [];
    for (let y = 2; y < k.height - 3; y += j) for (let x = 2; x < k.width - 3; x += j) if (isi(x, y) && isi(x - s, y) && isi(x + s, y) && isi(x, y - s) && isi(x, y + s)) titik.push({ x, y, u: j * 0.5, w: 4, t: (x / l) * lama });
    return titik;
  };
  return { susun, dasar };
}
