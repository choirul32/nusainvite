/* Popcorn di kanvas: meletup di kaca mesin, dituang ke kotak, lalu dilempar ke udara. Tumpukannya memakai
   peta tinggi per kolom, jadi tidak ada tabrakan antarbutir yang dihitung. */

export type Kotak = { x: number; y: number; w: number; h: number };
type Butir = { x: number; y: number; vx: number; vy: number; r: number; a: number; va: number; g: number; di: 'kaca' | 'tuang' | 'kotak' | 'udara'; diam: boolean; tuju: number };
const KOLOM = 12;

export class Jagung {
  private c: CanvasRenderingContext2D;
  private butir: Butir[] = [];
  private tinggi = new Float32Array(KOLOM);
  private bingkai = 0;
  private lalu = 0;
  private gambar: HTMLImageElement[];
  private el: HTMLCanvasElement;
  private kaca: Kotak;
  private wadah: Kotak;

  /** `kaca` dan `wadah` dalam pecahan kanvas; `y` wadah = bibir kotaknya. */
  constructor(el: HTMLCanvasElement, src: string[], kaca: Kotak, wadah: Kotak, readonly penuh = 64) {
    this.el = el; this.kaca = kaca; this.wadah = wadah;
    this.c = el.getContext('2d') as CanvasRenderingContext2D;
    this.gambar = src.map((s) => { const i = new Image(); i.onload = () => this.lukis(); i.src = s; return i; });
    this.ukur();
  }

  ukur() {
    const d = Math.min(2, devicePixelRatio || 1);
    const [w, h] = [this.el.clientWidth, this.el.clientHeight];
    if (!w) return;
    this.el.width = Math.round(w * d); this.el.height = Math.round(h * d);
    this.c.setTransform(this.el.width, 0, 0, this.el.width, 0, 0);
    this.lukis();
  }

  /** Satuan jarak = lebar kanvas. */
  private get rasio() { return this.el.height / Math.max(1, this.el.width); }
  private k(k: Kotak): Kotak { return { x: k.x, w: k.w, y: k.y * this.rasio, h: k.h * this.rasio }; }
  get isi() { return this.butir.length; }

  letupkan(langsung = false) {
    if (this.butir.length >= this.penuh) return;
    const q = this.k(this.kaca);
    const b: Butir = { x: q.x + q.w * (0.3 + Math.random() * 0.4), y: q.y + q.h * 0.55, vx: (Math.random() - 0.5) * 1.5, vy: -0.7 - Math.random() * 0.8, r: 0.036 + Math.random() * 0.016, a: Math.random() * 6.3, va: (Math.random() - 0.5) * 12, g: this.butir.length % this.gambar.length, di: 'kaca', diam: false, tuju: 0 };
    this.butir.push(b);
    if (langsung) { b.x = q.x + q.w * (0.06 + 0.88 * ((this.butir.length * 0.618) % 1)); this.duduk(b, q); this.lukis(); } else this.jalan();
  }

  private duduk(b: Butir, q: Kotak) {
    const k = Math.max(0, Math.min(KOLOM - 1, Math.floor(((b.x - q.x) / q.w) * KOLOM)));
    let j = k;
    for (const t of [k - 1, k + 1]) if (t >= 0 && t < KOLOM && this.tinggi[t] < this.tinggi[j] - 0.012) j = t;
    b.x += (j - k) * (q.w / KOLOM) * 0.8;
    b.y = q.y + q.h - this.tinggi[j] - b.r * 0.72;
    for (let t = Math.max(0, j - 1); t <= Math.min(KOLOM - 1, j + 1); t++) this.tinggi[t] += b.r * (t === j ? 0.62 : 0.3);
    b.diam = true; b.vx = b.vy = b.va = 0;
  }

  /** Semua butir di kaca meluncur melengkung ke kotak dan menggunung di bibirnya. */
  tuang(langsung = false) {
    const w = this.k(this.wadah);
    this.butir.forEach((b, i) => {
      b.di = 'tuang'; b.diam = false; b.tuju = langsung ? 0 : i * 0.018;
      b.vx = 0; b.vy = 0; b.va = 6 - (i % 5) * 3;
      if (langsung) this.gunung(b, i, w);
    });
    if (langsung) this.lukis(); else this.jalan();
  }

  private gunung(b: Butir, i: number, w: Kotak) {
    /* Baris bawah penuh, makin ke atas makin sempit. */
    const u = i / this.penuh;
    const baris = Math.floor(Math.sqrt(u) * 5);
    const lebar = w.w * (0.92 - (4 - baris) * 0.15);
    b.x = w.x + w.w / 2 + (((i * 0.618) % 1) - 0.5) * lebar;
    b.y = w.y + w.h * 0.12 - (4 - baris) * 0.034;
    b.di = 'kotak'; b.diam = true; b.vx = b.vy = 0;
  }

  lempar() {
    for (const b of this.butir) { b.di = 'udara'; b.diam = false; b.vx = (Math.random() - 0.5) * 2.1; b.vy = -1.9 - Math.random() * 1.7; b.va = (Math.random() - 0.5) * 16; }
    this.tinggi.fill(0);
    this.jalan();
  }

  private jalan() {
    if (this.bingkai) return;
    this.lalu = performance.now();
    this.bingkai = requestAnimationFrame(this.langkah);
  }

  private langkah = (kini: number) => {
    const dt = Math.max(0.001, Math.min(0.033, (kini - this.lalu) / 1000));
    this.lalu = kini;
    const [q, w] = [this.k(this.kaca), this.k(this.wadah)];
    let gerak = false;
    this.butir.forEach((b, i) => {
      if (b.diam) return;
      gerak = true;
      if (b.di === 'tuang') {
        b.tuju -= dt;
        if (b.tuju > 0) return;
        const t = Math.min(1, -b.tuju / 0.62);
        if (b.vx === 0) { b.vx = b.x; b.vy = b.y; }
        const x = w.x + w.w / 2 + (((i * 0.618) % 1) - 0.5) * w.w * 0.6;
        b.x = b.vx + (x - b.vx) * t;
        b.y = b.vy + (w.y - b.vy) * t * t - Math.sin(t * Math.PI) * 0.1;
        b.a += b.va * dt;
        if (t >= 1) this.gunung(b, i, w);
        return;
      }
      b.vy += 3.6 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (b.di !== 'kaca') return;
      if (b.x < q.x + b.r || b.x > q.x + q.w - b.r) { b.vx *= -0.55; b.x = Math.max(q.x + b.r, Math.min(q.x + q.w - b.r, b.x)); }
      if (b.y < q.y + b.r) { b.y = q.y + b.r; b.vy = Math.abs(b.vy) * 0.3; }
      const kol = Math.max(0, Math.min(KOLOM - 1, Math.floor(((b.x - q.x) / q.w) * KOLOM)));
      if (b.vy > 0 && b.y > q.y + q.h - this.tinggi[kol] - b.r * 0.72) this.duduk(b, q);
    });
    this.butir = this.butir.filter((b) => b.di !== 'udara' || b.y < this.rasio + 0.2);
    this.lukis();
    this.bingkai = gerak ? requestAnimationFrame(this.langkah) : 0;
  };

  private lukis() {
    const c = this.c;
    c.clearRect(0, 0, 1, this.rasio);
    for (const b of this.butir) {
      const g = this.gambar[b.g];
      if (!g.complete || !g.naturalWidth) continue;
      c.save(); c.translate(b.x, b.y); c.rotate(b.a);
      c.drawImage(g, -b.r, (-b.r * g.naturalHeight) / g.naturalWidth, b.r * 2, (b.r * 2 * g.naturalHeight) / g.naturalWidth);
      c.restore();
    }
  }

  lepas() { cancelAnimationFrame(this.bingkai); this.bingkai = 0; }
}
