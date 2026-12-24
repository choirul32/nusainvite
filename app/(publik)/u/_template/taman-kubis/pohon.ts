import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { beratLuas, pecahkan, type Titik } from '../retak-emas/retak';
import { BERSAMA } from './aset';
import { jadi } from './bunyi';
import { kerapatan } from './cetak';
import { acak, garisTepi, jejak, sudutSaja } from './kuas';
import { muat } from './muat';

/* Lukisan pohon yang diwarnai doa: satu doa satu bidang. Bidang tanpa doa masih berupa sketsa. */
export const MUAT = 12;
export const [L, T] = [760, 946];
/** Diisi dari tengah pohon ke luar. */
export const BIDANG = pecahkan({ w: L, h: T, n: MUAT, benih: 18, goyang: 0, pusat: [0.5, 0.4] }).keping
  .map((k) => ({ p: sudutSaja(k.p), ...beratLuas(k.p) }))
  .sort((a, b) => Math.hypot(a.x - L / 2, a.y - T * 0.4) - Math.hypot(b.x - L / 2, b.y - T * 0.4));
export const potong = (p: Titik[]) => `polygon(${p.map(([x, y]) => `${((x / L) * 100).toFixed(2)}% ${((y / T) * 100).toFixed(2)}%`).join()})`;

export class Pohon {
  private im: HTMLImageElement | null = null;
  private sketsa: HTMLCanvasElement | null = null;
  private bingkai = 0;
  private hidup = true;
  private isi = 0;
  private aktif = -1;
  private io: IntersectionObserver;

  constructor(private k: HTMLCanvasElement) {
    this.io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      this.io.disconnect();
      void muat(BERSAMA.src).then((im) => {
        if (!this.hidup || !im) return;
        this.im = im;
        const D = Math.min(L / k.clientWidth, kerapatan());
        k.width = Math.round(k.clientWidth * D); k.height = Math.round((k.width * T) / L);
        this.lukis();
      });
    }, { rootMargin: '60% 0px' });
    this.io.observe(k);
  }

  /** `isi` = banyak bidang yang sudah berwarna, `aktif` = bidang doa yang sedang dibaca. */
  atur(isi: number, aktif: number) { this.isi = Math.min(MUAT, isi); this.aktif = aktif; if (!this.bingkai) this.lukis(); }

  /** Bidang terakhir terbang masuk ke tempatnya. */
  terbang() {
    if (kurangiGerak()) { this.lukis(); return; }
    const t0 = performance.now() + 420;
    const langkah = (kini: number) => {
      const p = Math.max(0, Math.min(1, (kini - t0) / 900));
      this.lukis(p < 1 ? this.isi - 1 : -1, p);
      if (p < 1) this.bingkai = requestAnimationFrame(langkah); else { this.bingkai = 0; jadi(); getar(12); }
    };
    cancelAnimationFrame(this.bingkai); this.bingkai = requestAnimationFrame(langkah);
  }
  lepas() { this.hidup = false; this.io.disconnect(); cancelAnimationFrame(this.bingkai); }

  private pucat(im: HTMLImageElement) {
    if (this.sketsa) return this.sketsa;
    const s = document.createElement('canvas');
    s.width = L / 2; s.height = T / 2;
    const x = s.getContext('2d');
    if (x) { x.fillStyle = '#efe3cb'; x.fillRect(0, 0, L, T); x.globalAlpha = 0.3; x.globalCompositeOperation = 'luminosity'; x.drawImage(im, 0, 0, L / 2, T / 2); }
    this.sketsa = s;
    return s;
  }

  private lukis(datang = -1, p = 1) {
    const { k, im } = this;
    const c = k.getContext('2d');
    if (!c || !im) return;
    const f = k.width / L;
    c.setTransform(f, 0, 0, f, 0, 0);
    c.drawImage(this.pucat(im), 0, 0, L, T);
    const r = acak(4);
    BIDANG.forEach((b, i) => { if (i >= this.isi || i === datang) garisTepi(c, b.p, r, 3, '#8b775c', 0.2); });
    const warnai = (i: number) => { const b = BIDANG[i]; c.save(); jejak(c, b.p); c.clip(); c.drawImage(im, 0, 0, L, T); c.restore(); garisTepi(c, b.p, acak(i + 9), 7, '#17121c', 0.1); };
    for (let i = 0; i < this.isi; i++) if (i !== datang) warnai(i);
    const a = this.aktif === datang ? null : BIDANG[this.aktif];
    if (a) { jejak(c, a.p); c.lineJoin = 'miter'; c.strokeStyle = '#17121c'; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#ffd36b'; c.lineWidth = 9; c.stroke(); }
    if (datang < 0) return;
    const b = BIDANG[datang];
    const e = (1 - p) ** 3;
    c.save(); c.translate(b.x + e * 420, b.y + e * 300); c.rotate(e * 2.4); c.scale(1 + e * 0.5, 1 + e * 0.5); c.translate(-b.x, -b.y); warnai(datang); c.restore();
  }
}
