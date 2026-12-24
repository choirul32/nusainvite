import { luncur as bunyiLuncur, pecah as bunyiPecah } from './bunyi';

/* Kembang api di kanvas. Tiap roket pecah menjadi bunga: dahlia, krisan, seruni, atau hati. Jejaknya
   dibuat dengan memudarkan kanvas, jadi tiap percikan cukup satu garis pendek per bingkai. */

type Roket = { x: number; y0: number; y: number; t: number; lama: number; w: number; bentuk: number; senyap: boolean };
type Percik = { x: number; y: number; px: number; py: number; vx: number; vy: number; t: number; lama: number; w: string; u: number };
const WARNA = [['#ff4f45', '#ffd27a'], ['#ffc12e', '#fff3c4'], ['#38e0c8', '#ffe08a'], ['#ff72b4', '#fff0c0'], ['#ff8a3c', '#7ff0df']];
const MAKS = 620;

export class Kembang {
  private c: CanvasRenderingContext2D | null;
  private roket: Roket[] = [];
  private percik: Percik[] = [];
  private l = 0;
  private t = 0;
  private f = 1;
  private bingkai = 0;
  private lalu = 0;
  private sisa = 0;
  private pudar = 0;
  private ke = 0;
  private terlihat = false;
  private io: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, private saatPecah?: (x: number, y: number) => void) {
    this.c = kanvas.getContext('2d');
    this.ro = new ResizeObserver(() => this.ukur());
    this.io = new IntersectionObserver((e) => { this.terlihat = e[e.length - 1].isIntersecting; if (!this.terlihat) this.bersih(); });
    this.ro.observe(kanvas); this.io.observe(kanvas);
    this.ukur();
  }

  get tampak() { return this.terlihat && !document.hidden; }

  private ukur() {
    this.f = Math.min(1.5, window.devicePixelRatio || 1);
    this.l = this.kanvas.clientWidth; this.t = this.kanvas.clientHeight;
    this.kanvas.width = Math.round(this.l * this.f); this.kanvas.height = Math.round(this.t * this.f);
  }
  private bersih() { this.roket = []; this.percik = []; this.sisa = 0; }

  /** Luncurkan satu roket ke titik (px CSS di dalam kanvas). */
  luncur(x: number, y: number, senyap = false) {
    if (this.roket.length > 6) return;
    this.roket.push({ x, y0: Math.min(this.t, y + Math.min(this.t * 0.6, 340)), y, t: 0, lama: 0.62 + Math.random() * 0.16, w: this.ke % WARNA.length, bentuk: this.ke % 4, senyap });
    this.ke++;
    if (!senyap) bunyiLuncur();
    if (!this.bingkai) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.langkah); }
  }
  acak(senyap = true, atas = 0.12, bawah = 0.46) { this.luncur(this.l * (0.14 + Math.random() * 0.72), this.t * (atas + Math.random() * (bawah - atas)), senyap); }

  private pecah(r: Roket) {
    const besar = Math.min(this.l, 640) * 0.62;
    const beri = (a: number, v: number, w: string, u: number, lama: number) => { if (this.percik.length < MAKS) this.percik.push({ x: r.x, y: r.y, px: r.x, py: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, lama: lama * (0.8 + Math.random() * 0.4), w, u }); };
    const [luar, dalam] = WARNA[r.w];
    if (r.bentuk === 3) {
      for (let i = 0; i < 64; i++) { const s = (i / 64) * 6.283; const hx = 16 * Math.sin(s) ** 3; const hy = -(13 * Math.cos(s) - 5 * Math.cos(2 * s) - 2 * Math.cos(3 * s) - Math.cos(4 * s)); beri(Math.atan2(hy, hx), Math.hypot(hx, hy) * besar * 0.058, luar, 2.4, 1.5); }
    } else {
      const daun = [8, 12, 5][r.bentuk];
      for (let i = 0; i < 84; i++) { const a = (i / 84) * 6.283; beri(a, besar * (0.62 + 0.42 * Math.abs(Math.cos((a * daun) / 2))), luar, 2.3, 1.5); }
      for (let i = 0; i < 40; i++) beri((i / 40) * 6.283, besar * (0.34 + 0.12 * (i % 2)), dalam, 2, 1.2);
    }
    for (let i = 0; i < 16; i++) beri(Math.random() * 6.283, besar * 0.16 * Math.random(), '#fff6dc', 2.2, 1);
    if (!r.senyap) bunyiPecah();
    this.saatPecah?.(r.x, r.y);
  }

  private langkah = (kini: number) => {
    this.bingkai = 0;
    const c = this.c;
    if (!c) return;
    const dt = Math.min(0.04, (kini - this.lalu) / 1000);
    this.lalu = kini;
    c.setTransform(this.f, 0, 0, this.f, 0, 0);
    /* Dipudarkan tiap ±33 ms: pudar yang terlalu tipis tertahan pembulatan 8 bit dan meninggalkan bekas. */
    this.pudar += dt;
    if (this.pudar > 0.033) {
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = `rgba(0,0,0,${1 - Math.exp(-this.pudar * 7.5)})`;
      c.fillRect(0, 0, this.l, this.t);
      c.globalCompositeOperation = 'source-over';
      this.pudar = 0;
    }
    c.lineCap = 'round';
    this.roket = this.roket.filter((r) => {
      const y = (p: number) => r.y0 + (r.y - r.y0) * (1 - (1 - p) ** 2.4);
      const a = y(Math.min(1, r.t / r.lama));
      r.t += dt;
      const p = Math.min(1, r.t / r.lama);
      c.strokeStyle = '#ffe9b0'; c.lineWidth = 2.6; c.globalAlpha = 0.9;
      c.beginPath(); c.moveTo(r.x + Math.sin(a / 13) * 1.6, a); c.lineTo(r.x + Math.sin(y(p) / 13) * 1.6, y(p)); c.stroke();
      if (p >= 1) this.pecah(r);
      return p < 1;
    });
    const rem = Math.exp(-dt * 2.5);
    this.percik = this.percik.filter((p) => {
      p.t += dt; p.px = p.x; p.py = p.y;
      p.vx *= rem; p.vy = p.vy * rem + 62 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const s = 1 - p.t / p.lama;
      if (s <= 0) return false;
      c.globalAlpha = s > 0.35 ? 1 : (s / 0.35) * (Math.random() > 0.3 ? 1 : 0.35);
      c.strokeStyle = p.w; c.lineWidth = p.u;
      c.beginPath(); c.moveTo(p.px, p.py); c.lineTo(p.x, p.y); c.stroke();
      return true;
    });
    c.globalAlpha = 1;
    this.sisa = this.roket.length || this.percik.length ? 0.9 : this.sisa - dt;
    if (this.sisa > 0 && this.terlihat) this.bingkai = requestAnimationFrame(this.langkah);
    else c.clearRect(0, 0, this.l, this.t);
  };

  lepas() { cancelAnimationFrame(this.bingkai); this.io.disconnect(); this.ro.disconnect(); }
}
