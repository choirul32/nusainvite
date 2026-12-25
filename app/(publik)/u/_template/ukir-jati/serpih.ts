import { kurangiGerak } from '../popup-jawa/gerak';

/* Serpih kayu di satu kanvas. Berhenti menggambar begitu serpih terakhir jatuh keluar. */
type Butir = { x: number; y: number; vx: number; vy: number; a: number; va: number; u: number; g: HTMLImageElement; t: number };

export class Serpih {
  private isi: Butir[] = [];
  private bingkai = 0;
  private lalu = 0;
  private c: CanvasRenderingContext2D | null;
  private gambar: HTMLImageElement[];
  constructor(private el: HTMLCanvasElement, src: string[]) {
    this.c = el.getContext('2d');
    this.gambar = src.map((s) => { const g = new Image(); g.src = s; return g; });
  }
  ledak(x: number, y: number, dx: number, dy: number, n: number) {
    if (kurangiGerak() || this.isi.length > 90) return;
    for (let i = 0; i < n; i++) {
      const a = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.9;
      const s = 90 + Math.random() * 230;
      this.isi.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 130, a: Math.random() * 6.3, va: (Math.random() - 0.5) * 14, u: 11 + Math.random() * 19, g: this.gambar[Math.floor(Math.random() * this.gambar.length)], t: 0 });
    }
    if (!this.bingkai) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.langkah); }
  }
  private langkah = (kini: number) => {
    const dt = Math.min(0.04, Math.max(0, (kini - this.lalu) / 1000));
    this.lalu = kini;
    const [el, c] = [this.el, this.c];
    if (!c) return;
    const d = Math.min(1.5, window.devicePixelRatio || 1);
    const [w, h] = [el.clientWidth, el.clientHeight];
    if (el.width !== Math.round(w * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    for (const b of this.isi) {
      b.t += dt; b.vy += 760 * dt; b.vx *= 1 - 0.9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (!b.g.naturalWidth) continue;
      const l = (b.u * b.g.naturalWidth) / b.g.naturalHeight;
      c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(b.a * 1.7))); c.drawImage(b.g, -l / 2, -b.u / 2, l, b.u); c.restore();
    }
    this.isi = this.isi.filter((b) => b.y < h + 40 && b.t < 3);
    this.bingkai = this.isi.length ? requestAnimationFrame(this.langkah) : 0;
  };
  lepas() { cancelAnimationFrame(this.bingkai); this.bingkai = 0; this.isi = []; }
}
