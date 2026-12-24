/* Kebun tamu: tanaman tumbuh dari tanah sampai setinggi ketukan, lalu bergoyang. Kupu-kupu datang saat
   kebunnya mulai ramai. Satu kanvas, digambar hanya selama terlihat. */
import { muatGambar } from './mesin-hampar';

type Tanaman = { x: number; t: number; g: number; u: number; lahir: number; fase: number; miring: number; dorong: number; laju: number };
type Kupu = { x: number; y: number; ke: number; g: number; sudut: number; fase: number };
const BATAS = 64;
const akhir = (k: number) => 1 - (1 - k) ** 3;
const pantul = (k: number) => { const c = 1.9; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };

export type WarnaKebun = { batang: string; tinta: string };

export class Kebun {
  private ctx: CanvasRenderingContext2D | null;
  private bunga: (HTMLImageElement | null)[] = [];
  private kupuG: (HTMLImageElement | null)[] = [];
  private isi: Tanaman[] = [];
  private kupu: Kupu[] = [];
  private bingkai = 0;
  private lalu = 0;
  private terlihat = false;
  private l = 0;
  private t = 0;
  private dpr = 1;
  private n = 0;
  private io: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, bunga: string[], kupu: string[], private warna: WarnaKebun, private diam: boolean) {
    this.ctx = kanvas.getContext('2d');
    this.io = new IntersectionObserver((e) => { this.terlihat = e[e.length - 1].isIntersecting; this.jalan(); });
    this.ro = new ResizeObserver(() => this.ukur());
    this.io.observe(kanvas); this.ro.observe(kanvas);
    void Promise.all(bunga.map(muatGambar)).then((b) => { this.bunga = b; this.sekali(); });
    void Promise.all(kupu.map(muatGambar)).then((b) => { this.kupuG = b; });
  }

  private ukur() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.l = this.kanvas.clientWidth; this.t = this.kanvas.clientHeight;
    this.kanvas.width = Math.round(this.l * this.dpr); this.kanvas.height = Math.round(this.t * this.dpr);
    this.sekali();
  }

  /** x, y dalam px CSS kanvas; bunganya mekar tepat di titik itu. */
  tanam(x: number, y: number, tunda = 0) {
    const i = this.n++;
    this.isi.push({ x, t: Math.max(60, Math.min(this.t - 24, this.t - y)), g: i % Math.max(1, this.bunga.length), u: 46 + ((i * 23) % 34), lahir: performance.now() + tunda, fase: i * 1.7, miring: (((i * 37) % 40) - 20), dorong: 0, laju: 0 });
    if (this.isi.length > BATAS) this.isi.shift();
    if (this.isi.length % 5 === 0 && this.kupuG.length && this.kupu.length < 5) this.kupu.push({ x: -30, y: this.t * 0.3, ke: this.isi.length - 1, g: this.kupu.length % this.kupuG.length, sudut: 0, fase: i });
    /* Tetangganya ikut bergoyang. */
    for (const p of this.isi) p.laju += (p.x < x ? -1 : 1) * 90 * Math.exp(-(((p.x - x) / 60) ** 2));
    this.jalan(); this.sekali();
  }

  acak(n: number) { for (let i = 0; i < n; i++) this.tanam(this.l * (0.08 + 0.84 * ((this.n * 0.381966) % 1)), this.t * (0.16 + 0.5 * ((this.n * 0.7548) % 1)), i * 110); }

  private sekali() { if (this.diam) this.gambar(performance.now() + 9999); }

  private jalan() {
    if (this.bingkai || this.diam || !this.terlihat) return;
    this.lalu = performance.now();
    this.bingkai = requestAnimationFrame(this.langkah);
  }

  private langkah = (kini: number) => {
    this.bingkai = 0;
    const dt = Math.min(0.033, (kini - this.lalu) / 1000);
    this.lalu = kini;
    for (const p of this.isi) { p.laju += (-p.dorong * 42 - p.laju * 3.4) * dt; p.dorong += p.laju * dt; }
    for (const k of this.kupu) {
      const p = this.isi[k.ke % Math.max(1, this.isi.length)];
      if (!p) continue;
      const [tx, ty] = [p.x, this.t - p.t - 22];
      const [dx, dy] = [tx - k.x, ty - k.y];
      const j = Math.hypot(dx, dy);
      if (j < 8) { if (Math.random() < dt * 0.5) k.ke = Math.floor(Math.random() * this.isi.length); } else {
        const laju = Math.min(80, 24 + j) * dt;
        k.x += (dx / j) * laju + Math.sin(kini / 160 + k.fase) * 0.7; k.y += (dy / j) * laju + Math.cos(kini / 130 + k.fase) * 0.8;
        k.sudut += (Math.max(-0.6, Math.min(0.6, dx / 60)) - k.sudut) * dt * 5;
      }
    }
    this.gambar(kini);
    if (this.terlihat) this.bingkai = requestAnimationFrame(this.langkah);
  };

  private gambar(kini: number) {
    const c = this.ctx;
    if (!c) return;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.l, this.t);
    c.lineCap = 'round';
    for (const p of this.isi) {
      const umur = (kini - p.lahir) / 1000;
      if (umur <= 0) continue;
      const g = akhir(Math.min(1, umur / 0.75));
      const mekar = Math.max(0, pantul(Math.min(1, Math.max(0, (umur - 0.45) / 0.65))));
      const ayun = (this.diam ? 0 : Math.sin(kini / 900 + p.fase) * 5) + p.dorong;
      const [x1, y1] = [p.x + (p.miring * 0.3 + ayun) * g, this.t - p.t * g];
      const [xk, yk] = [p.x + p.miring, this.t - p.t * g * 0.52];
      for (const [w, tebal] of [[this.warna.tinta, 5.4], [this.warna.batang, 3.4]] as const) {
        c.strokeStyle = w; c.lineWidth = tebal;
        c.beginPath(); c.moveTo(p.x, this.t + 4); c.quadraticCurveTo(xk, yk, x1, y1); c.stroke();
      }
      for (const [f, sisi] of [[0.34, 1], [0.56, -1]] as const) {
        const u = (1 - f) ** 2 * p.x + 2 * (1 - f) * f * xk + f * f * x1;
        const v = (1 - f) ** 2 * this.t + 2 * (1 - f) * f * yk + f * f * y1;
        const s = 24 * Math.min(1, Math.max(0, umur - 0.2) * 2);
        c.beginPath(); c.moveTo(u, v); c.quadraticCurveTo(u + sisi * s * 0.5, v - s * 0.9, u + sisi * s, v - s * 0.35); c.quadraticCurveTo(u + sisi * s * 0.6, v + s * 0.12, u, v);
        c.fillStyle = this.warna.batang; c.fill(); c.strokeStyle = this.warna.tinta; c.lineWidth = 1; c.stroke();
      }
      const im = this.bunga[p.g];
      if (im && mekar > 0) {
        const w = p.u * mekar;
        c.save(); c.translate(x1, y1); c.rotate((ayun + p.miring * 0.4) / 60);
        c.drawImage(im, -w / 2, -w / 2, w, (w * im.height) / im.width); c.restore();
      }
    }
    for (const k of this.kupu) {
      const im = this.kupuG[k.g];
      if (!im) continue;
      const lebar = 0.25 + 0.75 * Math.abs(Math.sin(kini / 95 + k.fase));
      const w = 34;
      const h = (w * im.height) / im.width;
      c.save(); c.translate(k.x, k.y); c.rotate(k.sudut); c.scale(lebar, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
    }
  }

  lepas() { cancelAnimationFrame(this.bingkai); this.terlihat = false; this.io.disconnect(); this.ro.disconnect(); }
}
