import { SEGITIGA, TITIK } from './faset-data';

/* Langit pembuka: segitiga berwarna yang disapu cahaya jari, lalu pecah menjadi prisma yang beterbangan.
   Kanvas hanya digambar ulang selama cahayanya berpindah atau langitnya sedang pecah. */

const RASIO = 941 / 1672;
/** Langit yang belum disentuh digelapkan supaya bintangnya terbaca. */
const REDUP = 0.66;
type Keping = { t: number[]; x: number; y: number; w: [number, number, number]; vx: number; vy: number; putar: number; balik: number; tunda: number };
const hex = (s: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as [number, number, number];

export class Faset {
  private c: CanvasRenderingContext2D | null;
  private keping: Keping[] = [];
  private bintang: [number, number, number][] = [];
  private l = 0; private t = 0;
  private cahaya = { x: 0, y: 0, k: 0, tx: 0, ty: 0, tk: 0 };
  private bingkai = 0; private lalu = 0; private mulai = 0;
  private ro: ResizeObserver;
  private readonly lama = 1.5;

  constructor(private el: HTMLCanvasElement) {
    this.c = el.getContext('2d');
    this.ro = new ResizeObserver(() => this.ukur());
    this.ro.observe(el);
    this.ukur();
  }

  private ukur() {
    const d = Math.min(1.75, window.devicePixelRatio || 1);
    this.l = this.el.clientWidth; this.t = this.el.clientHeight;
    this.el.width = Math.round(this.l * d); this.el.height = Math.round(this.t * d);
    this.c?.setTransform(d, 0, 0, d, 0, 0);
    const L = Math.max(this.l, this.t * RASIO); const T = L / RASIO;
    const p = TITIK.map(([x, y]) => [(x / 1000) * L + (this.l - L) / 2, (y / 1000) * T + (this.t - T) / 2]);
    this.keping = SEGITIGA.map(([a, b, c, w]) => {
      const [x, y] = [(p[a][0] + p[b][0] + p[c][0]) / 3, (p[a][1] + p[b][1] + p[c][1]) / 3];
      return { x, y, t: [a, b, c].flatMap((i) => [p[i][0] - x, p[i][1] - y]), w: hex(w), vx: 0, vy: 0, putar: 0, balik: 0, tunda: 0 };
    });
    this.bintang = Array.from({ length: 74 }, (_, i) => [((i * 0.6180339) % 1) * this.l, ((i * 0.7548776 + 0.13) % 1) * this.t, 0.9 + ((i * 7) % 5) * 0.55]);
    if (!this.mulai) this.gambar(0);
  }

  /** Cahaya mengikuti jari; `k` 0 memadamkannya. */
  sorot(x: number, y: number, k = 1) {
    const q = this.cahaya;
    if (k) { if (q.k < 0.02) { q.x = x; q.y = y; } q.tx = x; q.ty = y; }
    q.tk = k;
    this.jalan();
  }

  /** Pecah dari titik (x, y): yang dekat lepas lebih dulu. */
  pecah(x: number, y: number) {
    const jauh = Math.hypot(this.l, this.t);
    for (const [i, k] of this.keping.entries()) {
      const [dx, dy] = [k.x - x, k.y - y];
      const s = Math.hypot(dx, dy) || 1;
      const v = 260 + ((i * 53) % 9) * 62;
      k.vx = (dx / s) * v; k.vy = (dy / s) * v - 60;
      k.putar = (((i * 31) % 11) / 5 - 1) * 2.6; k.balik = 2.2 + ((i * 17) % 7) * 0.6; k.tunda = (s / jauh) * 0.62;
    }
    this.mulai = performance.now();
    this.jalan();
  }

  private jalan() { if (!this.bingkai) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.langkah); } }
  private langkah = (kini: number) => {
    const dt = Math.min(0.05, Math.max(0, kini - this.lalu) / 1000);
    this.lalu = kini;
    const q = this.cahaya;
    const h = 1 - Math.exp(-dt * 9);
    q.x += (q.tx - q.x) * h; q.y += (q.ty - q.y) * h; q.k += (q.tk - q.k) * (1 - Math.exp(-dt * 5));
    const s = this.mulai ? Math.max(0.001, (kini - this.mulai) / 1000) : 0;
    this.gambar(s);
    const gerak = this.mulai ? s < this.lama + 0.7 : dt === 0 || Math.abs(q.tk - q.k) > 0.01 || Math.hypot(q.tx - q.x, q.ty - q.y) > 0.6;
    this.bingkai = gerak ? requestAnimationFrame(this.langkah) : 0;
  };

  private gambar(s: number) {
    const c = this.c;
    if (!c) return;
    c.clearRect(0, 0, this.l, this.t);
    const q = this.cahaya;
    const R = 2 * 130 * 130;
    c.lineWidth = 1; c.lineJoin = 'round';
    for (const k of this.keping) {
      const u = s ? Math.max(0, s - k.tunda) / this.lama : 0;
      if (u >= 1) continue;
      const g = q.k > 0.01 ? q.k * Math.exp(-((k.x - q.x) ** 2 + (k.y - q.y) ** 2) / R) : 0;
      /* Kepingan yang berputar memantulkan cahaya. */
      const a = u * k.balik; const kilau = u ? Math.abs(Math.sin(a * 2)) * 0.9 : 0;
      const m = REDUP + g * 1.4 + kilau + u; const p = g * 26 + kilau * 34;
      const e = u * (2 - u) * this.lama * 0.8;
      const [cx, cy] = [k.x + k.vx * e, k.y + k.vy * e + 260 * u * u];
      const besar = 1 + u * 0.7; const sk = Math.cos(a) * besar;
      const r = k.putar * u; const [co, si] = [Math.cos(r), Math.sin(r)];
      c.globalAlpha = u > 0.55 ? 1 - (u - 0.55) / 0.45 : 1;
      c.beginPath();
      for (let i = 0; i < 6; i += 2) { const x0 = k.t[i] * sk; const y0 = k.t[i + 1] * besar; c.lineTo(cx + x0 * co - y0 * si, cy + x0 * si + y0 * co); }
      c.closePath();
      c.fillStyle = `rgb(${Math.round(k.w[0] * m + p)},${Math.round(k.w[1] * m + p)},${Math.round(k.w[2] * m + p * 1.3)})`; c.fill();
      c.strokeStyle = `rgba(190,200,255,${(0.17 + g * 0.5 + kilau * 0.5).toFixed(2)})`; c.stroke();
    }
    c.globalAlpha = s ? Math.max(0, 1 - s * 2.4) * 0.8 : 0.8;
    c.fillStyle = '#e6ebff';
    for (const [x, y, r] of this.bintang) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854; const j = i % 2 ? r * 0.35 : r * 1.9; c.lineTo(x + Math.cos(a) * j, y + Math.sin(a) * j); } c.fill(); }
    c.globalAlpha = 1;
  }

  lepas() { cancelAnimationFrame(this.bingkai); this.ro.disconnect(); }
}
