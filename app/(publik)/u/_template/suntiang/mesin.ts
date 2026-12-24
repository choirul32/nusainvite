import { GAMBAR, IKAT, PUNCAK, PUSAT, RASIO, susunSuntiang, type Letak } from './susunan.ts';

/* Mesin gambar suntiang di satu kanvas: ±120 bunga emas yang ditanam satu per satu, bergetar di pegasnya,
   dan sesekali berkilau. Satu kanvas jauh lebih ringan daripada ratusan elemen beranimasi. */

type Bunga = Letak & { lahir: number; th: number; w: number };
type Opsi = { /** Dipanggil tiap bunga tertanam (nomor tingkat). */ saatTanam?: (baris: number) => void; /** Semua bunga sudah terpasang dan selesai tumbuh. */ saatPenuh?: () => void };

const TUMBUH = 420;
const pulas = (t: number) => { const x = t - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };

export class Mahkota {
  private ctx: CanvasRenderingContext2D | null;
  private bunga: Bunga[] = susunSuntiang().map((l) => ({ ...l, lahir: -1, th: 0, w: 0 }));
  private asal: (HTMLImageElement | null)[] = [];
  private kecil = new Map<string, HTMLCanvasElement>();
  private ikat: HTMLImageElement | null = null;
  private kote: HTMLImageElement | null = null;
  private gantung = { th: 0, w: 0, tampak: 0 };
  private tamu: Bunga | null = null;
  private L = 0;
  private dpr = 1;
  private bingkai = 0;
  private lalu = 0;
  private kilau = -1e9;
  private terlihat = false;
  private sudahPenuh = false;
  private diam = true;
  private io: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, private opsi: Opsi = {}) {
    this.ctx = kanvas.getContext('2d');
    const muat = (n: string, pasang: (im: HTMLImageElement) => void) => {
      const im = new Image();
      im.onload = () => { pasang(im); this.kecil.clear(); this.sekali(); };
      im.src = `/suntiang/${n}.webp`;
    };
    GAMBAR.forEach((n, i) => { this.asal[i] = null; muat(n, (im) => { this.asal[i] = im; }); });
    muat('laca', (im) => { this.ikat = im; });
    muat('kote', (im) => { this.kote = im; });
    this.io = new IntersectionObserver(([e]) => { this.terlihat = e.isIntersecting; this.atur(); });
    this.ro = new ResizeObserver(() => this.ukur());
    this.io.observe(kanvas);
    this.ro.observe(kanvas);
    this.ukur();
  }

  private ukur() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.L = this.kanvas.clientWidth;
    this.kanvas.width = Math.round(this.L * this.dpr);
    this.kanvas.height = Math.round(this.L * RASIO * this.dpr);
    this.kecil.clear();
    this.sekali();
  }

  /** Salinan gambar seukuran layar; menggambar dari gambar besar tiap bingkai jauh lebih lambat. */
  private salinan(g: number, u: number): HTMLCanvasElement | null {
    const im = this.asal[g];
    if (!im || !this.L) return null;
    const px = Math.max(4, Math.round(u * this.L * this.dpr));
    const kunci = `${g}:${px}`;
    let c = this.kecil.get(kunci);
    if (!c) {
      c = document.createElement('canvas');
      c.height = px; c.width = Math.max(1, Math.round((px * im.width) / im.height));
      c.getContext('2d')?.drawImage(im, 0, 0, c.width, c.height);
      this.kecil.set(kunci, c);
    }
    return c;
  }

  /** Mode gerak: false = hanya digambar bila ada perubahan (dipakai saat gerak dikurangi). */
  hidupkan(ya: boolean) { this.diam = !ya; this.atur(); this.sekali(); }

  kosongkan() { for (const b of this.bunga) Object.assign(b, { lahir: -1, th: 0, w: 0 }); this.sudahPenuh = false; this.gantung.tampak = 0; this.tamu = null; this.sekali(); }

  /** Semua bunga langsung terpasang tanpa animasi. */
  penuhkan() { for (const b of this.bunga) if (b.lahir < 0) b.lahir = performance.now() - TUMBUH; this.sudahPenuh = true; this.gantung.tampak = 1; this.sekali(); }

  get tertanam() { return this.bunga.filter((b) => b.lahir >= 0).length / this.bunga.length; }

  /** Tanam bunga di sekitar titik (px CSS di dalam kanvas). */
  tanamDekat(x: number, y: number, jauh: number) {
    const kini = performance.now();
    for (const b of this.bunga) {
      if (b.lahir >= 0) continue;
      const d = Math.hypot(b.x * this.L - x, b.y * this.L - y);
      if (d < jauh) this.tanam(b, kini + d * 1.4);
    }
  }

  private tanam(b: Bunga, kapan: number) {
    b.lahir = kapan;
    b.w = (Math.random() - 0.5) * 9;
    this.opsi.saatTanam?.(b.baris);
    for (const t of this.bunga) if (t !== b && t.lahir >= 0 && Math.hypot(t.x - b.x, t.y - b.y) < 0.09) t.w += (Math.random() - 0.5) * 5;
  }

  /** Sisa bunga tertanam sendiri, menyebar dari tengah ke tepi dan dari bawah ke puncak. */
  susunSisa() {
    const kini = performance.now();
    for (const b of this.bunga) if (b.lahir < 0) this.tanam(b, kini + b.baris * 105 + Math.abs(b.s) * 190);
  }

  /** Bunga tamu ditanam di puncak. */
  tanamTamu(langsung: boolean) {
    this.tamu = { ...PUNCAK, s: 0, g: 2, baris: 7, kaku: 60, lahir: performance.now() + (langsung ? -TUMBUH : 350), th: 0, w: langsung ? 0 : 6 };
    if (!langsung) setTimeout(() => this.hentak(13), 620);
    this.sekali();
  }

  /** Guncang semua bunga lalu kilaukan. */
  hentak(kuat: number) {
    for (const b of this.bunga) b.w += (Math.random() - 0.5) * kuat;
    this.gantung.w += (Math.random() < 0.5 ? -1 : 1) * kuat * 0.12;
    this.kilau = performance.now();
    this.atur();
  }

  private atur() {
    const perlu = this.terlihat && !this.diam;
    if (perlu && !this.bingkai) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.langkah); }
    if (!perlu && this.bingkai) { cancelAnimationFrame(this.bingkai); this.bingkai = 0; }
  }

  private sekali() { if (!this.bingkai) requestAnimationFrame((t) => { if (!this.bingkai) this.gambar(t); }); }

  private langkah = (kini: number) => {
    this.bingkai = 0;
    const dt = Math.min(0.033, (kini - this.lalu) / 1000);
    this.lalu = kini;
    let penuh = true;
    for (const b of this.tamu ? [...this.bunga, this.tamu] : this.bunga) {
      if (b.lahir < 0 || kini < b.lahir + TUMBUH) penuh = false;
      if (b.lahir < 0) continue;
      /* Pegas teredam; kambang goyang mendapat usikan kecil terus-menerus supaya tidak pernah benar-benar diam. */
      if (b.kaku < 60) b.w += (Math.random() - 0.5) * 14 * dt * 9;
      b.w += (-b.kaku * b.th - 3.1 * b.w) * dt;
      b.th = Math.max(-0.7, Math.min(0.7, b.th + b.w * dt));
    }
    const g = this.gantung;
    if (this.sudahPenuh) g.tampak = Math.min(1, g.tampak + dt * 1.9);
    g.w += (-19 * g.th - 0.8 * g.w + Math.sin(kini / 1300) * 0.12) * dt;
    g.th += g.w * dt;
    if (kini - this.kilau > 6500) this.kilau = kini;
    this.gambar(kini);
    if (penuh && !this.sudahPenuh) { this.sudahPenuh = true; g.w = 2.2; this.hentak(12); this.opsi.saatPenuh?.(); }
    this.atur();
  };

  private taruh(im: CanvasImageSource & { width: number; height: number }, x: number, y: number, putar: number, skala: number, pangkal: number) {
    const c = this.ctx;
    if (!c) return;
    const f = this.L * this.dpr;
    c.setTransform(Math.cos(putar) * skala, Math.sin(putar) * skala, -Math.sin(putar) * skala, Math.cos(putar) * skala, x * f, y * f);
    c.drawImage(im, -im.width / 2, -im.height * pangkal);
  }

  private gambar(kini: number) {
    const c = this.ctx;
    if (!c || !this.L) return;
    const f = this.L * this.dpr;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.kanvas.width, this.kanvas.height);

    /* Tempat kosong: titik emas samar, dengan cahaya yang menyapu melengkung sebagai petunjuk usapan. */
    const sapu = ((kini % 2600) / 2600) * 3.6 - 1.8;
    for (const b of this.bunga) {
      if (b.lahir >= 0 && kini >= b.lahir) continue;
      const dekat = Math.max(0, 1 - Math.abs(b.s - sapu) / 0.34) * (b.baris > 0 && b.baris < 6 ? 1 : 0.35);
      c.beginPath();
      c.arc(b.x * f, b.y * f, b.u * f * (0.1 + dekat * 0.1), 0, 6.3);
      c.fillStyle = `rgba(243, 196, 98, ${0.24 + dekat * 0.7})`;
      c.fill();
    }

    const lukis = (b: Bunga) => {
      if (b.lahir < 0 || kini < b.lahir) return;
      const im = this.salinan(b.g, b.u);
      if (!im) return;
      const t = Math.min(1, (kini - b.lahir) / TUMBUH);
      const geser = b.th * b.u * 0.5;
      const tangkai = b.g === 4;
      this.taruh(im, b.x + (tangkai ? 0 : Math.cos(b.s) * geser), b.y + (tangkai ? 0 : Math.sin(b.s) * geser), b.s + b.th, t < 1 ? Math.max(0.01, pulas(t)) : 1, tangkai ? 0.96 : 0.5);
    };
    /* Tingkat luar digambar lebih dulu supaya tertutup tingkat di bawahnya. */
    for (let i = this.bunga.length - 1; i >= 0; i--) lukis(this.bunga[i]);
    if (this.tamu) lukis(this.tamu);

    if (this.ikat) {
      const s = (IKAT.lebar * f) / this.ikat.width;
      c.setTransform(s, 0, 0, s, (PUSAT.x - IKAT.lebar / 2) * f, (PUSAT.y - IKAT.r) * f);
      c.drawImage(this.ikat, 0, 0);
    }
    if (this.kote && this.gantung.tampak > 0) {
      const s = ((0.27 * f) / this.kote.height) * (0.3 + 0.7 * pulas(this.gantung.tampak));
      for (const sisi of [-1, 1]) {
        c.setTransform(Math.cos(this.gantung.th) * s, Math.sin(this.gantung.th) * s, -Math.sin(this.gantung.th) * s, Math.cos(this.gantung.th) * s, (PUSAT.x + sisi * IKAT.r * 0.93) * f, (PUSAT.y - 0.02) * f);
        c.drawImage(this.kote, -this.kote.width / 2, 0);
      }
    }

    const k = (kini - this.kilau) / 1200;
    if (k >= 0 && k < 1) {
      const x = (-0.35 + k * 1.7) * f;
      const g = c.createLinearGradient(x - 0.13 * f, 0, x + 0.13 * f, 0.06 * f);
      g.addColorStop(0, 'rgba(255, 250, 225, 0)'); g.addColorStop(0.5, 'rgba(255, 250, 225, .72)'); g.addColorStop(1, 'rgba(255, 250, 225, 0)');
      c.setTransform(1, 0, -0.35, 1, 0.12 * f, 0);
      c.globalCompositeOperation = 'source-atop';
      c.fillStyle = g;
      c.fillRect(-f, 0, f * 3, f);
      c.globalCompositeOperation = 'source-over';
    }
  }

  lepas() { cancelAnimationFrame(this.bingkai); this.bingkai = 0; this.diam = true; this.terlihat = false; this.io.disconnect(); this.ro.disconnect(); }
}
