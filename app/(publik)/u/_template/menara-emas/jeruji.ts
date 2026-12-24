/* Kisi lipat lift. Batangnya berpanjang tetap, jadi saat dilipat silangnya menegak seperti kisi sungguhan.
   Hanya digambar saat berubah. */

const BUKU = 7;

function kisi(c: CanvasRenderingContext2D, l: number, t: number, q: number) {
  const n = Math.max(4, Math.min(8, Math.round(l / 42)));
  const penuh = l / n;
  const s = BUKU + (penuh - BUKU) * q;
  const L = Math.hypot(penuh, penuh * 1.05);
  const dy = Math.sqrt(L * L - s * s);
  const m = Math.ceil(t / 2 / dy) + 1;
  const silang = (arah: 1 | -1) => {
    c.beginPath();
    for (let i = 0; i < n; i++) for (let k = -m; k <= m; k++) {
      if ((k + i) % 2 !== 0) continue;
      c.moveTo(i * s, t / 2 + k * dy); c.lineTo((i + 1) * s, t / 2 + (k + arah) * dy);
    }
  };
  c.lineCap = 'butt';
  const gores = (lebar: number, warna: string, dx = 0, d = 0) => { c.save(); c.translate(dx, d); c.lineWidth = lebar; c.strokeStyle = warna; c.stroke(); c.restore(); };
  for (const arah of [1, -1] as const) {
    silang(arah);
    gores(7, 'rgba(0,0,0,.42)', 5, 7);
    gores(6.4, '#3a2408');
    gores(4.6, arah === 1 ? '#8d6426' : '#b98a3c');
    gores(1.3, arah === 1 ? '#d8b062' : '#fff0bd', -0.9, -0.9);
  }
  const g = c.createLinearGradient(-4, 0, 5, 0);
  ['#2e1c06', '#a87a30', '#fff3c6', '#c4933f', '#6d4a17', '#2a1905'].forEach((w, i, a) => g.addColorStop(i / (a.length - 1), w));
  for (let i = 0; i <= n; i++) {
    c.save(); c.translate(i * s, 0);
    c.fillStyle = 'rgba(0,0,0,.4)'; c.fillRect(2, 0, 7, t);
    c.fillStyle = g; c.fillRect(-4, 0, 8, t);
    c.fillStyle = '#ffeab0';
    for (let k = -m; k <= m; k++) if ((k + i) % 2 === 0) { const y = t / 2 + k * dy; c.beginPath(); c.moveTo(0, y - 5); c.lineTo(4, y); c.lineTo(0, y + 5); c.lineTo(-4, y); c.fill(); }
    c.restore();
  }
}

export class Jeruji {
  private q = 0;
  private bingkai = 0;
  private ro: ResizeObserver;

  constructor(private el: HTMLCanvasElement, awal: number) {
    this.q = awal;
    this.ro = new ResizeObserver(() => this.gambar());
    this.ro.observe(el);
  }

  private gambar() {
    const { el, q } = this;
    const [l, t] = [el.clientWidth, el.clientHeight];
    const c = l && t ? el.getContext('2d') : null;
    if (!c) return;
    const d = Math.min(l > 700 ? 1.25 : 1.75, window.devicePixelRatio || 1);
    const [w, h] = [Math.round(l * d), Math.round(t * d)];
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, l, t);
    kisi(c, l / 2, t, q);
    c.setTransform(-d, 0, 0, d, w, 0);
    kisi(c, l / 2, t, q);
  }

  /** 0 = terlipat di kedua sisi, 1 = tertutup. */
  pasang(q: number) { cancelAnimationFrame(this.bingkai); this.q = q; this.gambar(); }

  menuju(q: number, ms: number, usai?: () => void) {
    cancelAnimationFrame(this.bingkai);
    const [dari, mulai] = [this.q, performance.now()];
    const langkah = (kini: number) => {
      const x = Math.min(1, Math.max(0, (kini - mulai) / ms));
      this.q = dari + (q - dari) * (x < 0.5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2);
      this.gambar();
      if (x < 1) this.bingkai = requestAnimationFrame(langkah); else usai?.();
    };
    this.bingkai = requestAnimationFrame(langkah);
  }

  henti() { cancelAnimationFrame(this.bingkai); this.ro.disconnect(); }
}
