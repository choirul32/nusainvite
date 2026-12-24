/* Hamparan bunga yang menyibak. Gambar petak bunga dipotong menjadi irisan tegak; pangkalnya diam dan
   pucuknya digeser oleh pegas yang didorong jari, guliran, dan angin. */

const LEBAR_IRIS = 11;
const gambar = new Map<string, Promise<HTMLImageElement | null>>();
const ubin = new Map<string, HTMLCanvasElement>();

export function muatGambar(src: string): Promise<HTMLImageElement | null> {
  let g = gambar.get(src);
  if (!g) {
    g = new Promise((r) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
    gambar.set(src, g);
  }
  return g;
}

/** Petak asli dan cerminnya berdampingan, sudah seukuran layar: dipakai bersama semua hamparan di halaman. */
function siapkanUbin(im: HTMLImageElement, src: string, tinggi: number): HTMLCanvasElement {
  const kunci = `${src}:${tinggi}`;
  const ada = ubin.get(kunci);
  if (ada) return ada;
  const c = document.createElement('canvas');
  const l = Math.round((im.naturalWidth * tinggi) / im.naturalHeight);
  c.width = l * 2; c.height = tinggi;
  const g = c.getContext('2d');
  if (g) {
    g.imageSmoothingQuality = 'high';
    g.drawImage(im, 0, 0, l, tinggi);
    g.setTransform(-1, 0, 0, 1, l * 2, 0);
    g.drawImage(im, 0, 0, l, tinggi);
  }
  ubin.set(kunci, c);
  return c;
}

export class Hampar {
  private ctx: CanvasRenderingContext2D | null;
  private im: HTMLImageElement | null = null;
  private petak: HTMLCanvasElement | null = null;
  private d = new Float32Array(0);
  private v = new Float32Array(0);
  private dpr = 1;
  private bingkai = 0;
  private lalu = 0;
  private terlihat = false;
  private lepasan = false;
  private jari = { x: 0, ada: false };
  private gulir = 0;
  private io: IntersectionObserver;
  private siap: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, private src: string, private geser: number, private diam: boolean) {
    this.ctx = kanvas.getContext('2d');
    this.io = new IntersectionObserver((e) => { this.terlihat = e[e.length - 1].isIntersecting; this.jalan(); });
    /* Gambar disiapkan sebelum terlihat, geraknya baru berjalan saat benar-benar di layar. */
    this.siap = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      this.siap.disconnect();
      void muatGambar(src).then((im) => { this.im = im; this.ukur(); });
    }, { rootMargin: '700px 0px' });
    this.ro = new ResizeObserver(() => this.ukur());
    this.io.observe(kanvas); this.siap.observe(kanvas);
    this.ro.observe(kanvas);
    if (diam) return;
    this.gulir = window.scrollY;
    window.addEventListener('pointermove', this.saatGerak, { passive: true });
    window.addEventListener('touchmove', this.saatSentuh, { passive: true });
    window.addEventListener('scroll', this.saatGulir, { passive: true });
  }

  private ukur() {
    if (this.lepasan || !this.im) return;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    const [l, t] = [Math.round(this.kanvas.clientWidth * this.dpr), Math.round(this.kanvas.clientHeight * this.dpr)];
    if (!l || !t) return;
    if (this.kanvas.width !== l || this.kanvas.height !== t) { this.kanvas.width = l; this.kanvas.height = t; }
    this.petak = siapkanUbin(this.im, this.src, Math.round(t * 0.94));
    const n = Math.ceil(this.kanvas.clientWidth / LEBAR_IRIS) + 9;
    if (this.d.length !== n) { this.d = new Float32Array(n); this.v = new Float32Array(n); }
    this.gambarkan(this.diam ? 0 : 1);
    this.jalan();
  }

  private saatGerak = (e: PointerEvent) => { if (e.pointerType !== 'touch') this.sentuh(e.clientX, e.clientY); };
  private saatSentuh = (e: TouchEvent) => { const t = e.touches[0]; if (t) this.sentuh(t.clientX, t.clientY); };

  private sentuh(x: number, y: number) {
    if (!this.terlihat) return;
    const k = this.kanvas.getBoundingClientRect();
    if (y < k.top - 30 || y > k.bottom + 30) { this.jari.ada = false; return; }
    const lokal = x - k.left;
    if (this.jari.ada) this.dorong(lokal, Math.max(-60, Math.min(60, lokal - this.jari.x)));
    this.jari = { x: lokal, ada: true };
  }

  /** Dorong batang di sekitar x (px CSS). */
  dorong(x: number, kuat: number, lebar = 64) {
    for (let i = 0; i < this.v.length; i++) {
      const j = ((i - 3) * LEBAR_IRIS - x) / lebar;
      this.v[i] += kuat * 11 * Math.exp(-j * j);
    }
  }

  private saatGulir = () => {
    const y = window.scrollY;
    const beda = Math.max(-40, Math.min(40, y - this.gulir));
    this.gulir = y;
    if (!this.terlihat) return;
    for (let i = 0; i < this.v.length; i++) this.v[i] += beda * 0.55 * Math.sin(i * 0.5 + this.geser * 9);
  };

  private jalan() {
    if (this.lepasan || this.bingkai || this.diam || !this.terlihat || !this.petak) return;
    this.lalu = performance.now();
    this.bingkai = requestAnimationFrame(this.langkah);
  }

  private langkah = (kini: number) => {
    this.bingkai = 0;
    const dt = Math.min(0.033, (kini - this.lalu) / 1000);
    this.lalu = kini;
    const { d, v } = this;
    const n = d.length;
    const t = kini / 1000 + this.geser * 20;
    for (let i = 0; i < n; i++) {
      const kiri = d[i ? i - 1 : 0];
      const kanan = d[i < n - 1 ? i + 1 : i];
      const hembus = Math.sin(t * 0.9 - i * 0.16) * 3.4 + Math.sin(t * 2.1 - i * 0.37) * 1.3;
      v[i] += ((hembus - d[i]) * 46 + (kiri + kanan - 2 * d[i]) * 130 - v[i] * 4.6) * dt;
    }
    for (let i = 0; i < n; i++) d[i] = Math.max(-46, Math.min(46, d[i] + v[i] * dt));
    this.gambarkan(1);
    if (this.terlihat && !this.lepasan) this.bingkai = requestAnimationFrame(this.langkah);
  };

  private gambarkan(hidup: number) {
    const [c, p] = [this.ctx, this.petak];
    if (!c || !p) return;
    const { width: L, height: T } = this.kanvas;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, L, T);
    /* Lebar irisan dibulatkan supaya pas habis di ujung petak; sambungannya tidak bercelah. */
    const banyak = Math.max(1, Math.round(p.width / (LEBAR_IRIS * this.dpr)));
    const w = p.width / banyak;
    const t = p.height;
    const awal = Math.floor(this.geser * banyak);
    for (let i = 0; i < this.d.length; i++) {
      const s = this.d[i] * this.dpr * hidup;
      /* Pucuk yang terdorong ikut merunduk sedikit. */
      const runduk = Math.abs(s) * 0.16;
      const sx = ((awal + i) % banyak) * w;
      const lebar = Math.min(w + 1.5, p.width - sx);
      c.setTransform(1, 0, -s / t, 1 - runduk / t, (i - 3) * w + s, T - t + runduk);
      c.drawImage(p, sx, 0, lebar, t, 0, 0, lebar, t);
    }
  }

  lepas() {
    this.lepasan = true;
    cancelAnimationFrame(this.bingkai);
    this.io.disconnect(); this.siap.disconnect(); this.ro.disconnect();
    window.removeEventListener('pointermove', this.saatGerak);
    window.removeEventListener('touchmove', this.saatSentuh);
    window.removeEventListener('scroll', this.saatGulir);
  }
}
