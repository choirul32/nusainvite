/* Mesin kain berkibar: gambar dipotong menjadi irisan tegak yang digeser mengikuti gelombang, makin jauh
   dari tiang makin besar ayunannya, dengan terang-gelap menurut lerengnya. Dipakai galeri dan panji RSVP. */

type Sumber = HTMLImageElement | HTMLCanvasElement;
const IRIS = 54;

export class Kibar {
  private ctx: CanvasRenderingContext2D | null;
  private kini: Sumber | null = null;
  private lama: Sumber | null = null;
  private pindah = -1e9;
  private arah = 1;
  private bingkai = 0;
  private terlihat = false;
  private lepasan = false;
  private kuat = 1;
  private io: IntersectionObserver;

  /** `diam` = gambar sekali tanpa gerak (gerak dikurangi). */
  constructor(private kanvas: HTMLCanvasElement, private diam: boolean) {
    this.ctx = kanvas.getContext('2d');
    this.io = new IntersectionObserver(([e]) => { this.terlihat = e.isIntersecting; this.jalan(); });
    this.io.observe(kanvas);
  }

  /** Ganti kain; yang lama terbang ke arah geseran. Keduanya digambar penuh: irisan yang tembus pandang akan bergaris. */
  ganti(s: Sumber, arah = 1) {
    if (this.kini && !this.diam) { this.lama = this.kini; this.pindah = performance.now(); this.arah = arah; this.kuat = 2.1; }
    this.kini = s;
    this.jalan();
  }

  /** Tiupan angin sesaat. */
  tiup(k: number) { this.kuat = Math.min(3, this.kuat + k); this.jalan(); }

  private jalan() {
    if (this.lepasan || this.bingkai) return;
    if (this.diam || this.terlihat) this.bingkai = requestAnimationFrame(this.langkah);
  }

  private langkah = (t: number) => {
    this.bingkai = 0;
    this.kuat += (1 - this.kuat) * 0.022;
    this.gambar(t);
    if (!this.diam && this.terlihat) this.jalan();
  };

  private lembar(s: Sumber, t: number, geser: number) {
    const c = this.ctx;
    if (!c) return;
    const { width: W, height: H } = this.kanvas;
    const [sw, sh] = s instanceof HTMLImageElement ? [s.naturalWidth, s.naturalHeight] : [s.width, s.height];
    if (!sw || !sh) return;
    /* Kain mengisi bidang dengan sisa atas-bawah untuk ayunan; gambar dipotong tengah agar pas. */
    const [kw, kh] = [W * 0.97, H * 0.86];
    const skala = Math.max(kw / sw, kh / sh);
    const [pw, ph] = [kw / skala, kh / skala];
    const [px, py] = [(sw - pw) / 2, (sh - ph) * 0.35];
    const amp = this.diam ? 0 : H * 0.034 * this.kuat;
    const f = (x: number) => x * 7.6 - t / 330;
    const jauh = (x: number) => Math.sqrt(x) * 0.95 + 0.05;
    const naik = (x: number) => H * 0.07 + (Math.sin(f(x)) + 0.35 * Math.sin(f(x) * 1.9 + 1)) * amp * jauh(x);
    /* Batas irisan dibulatkan ke piksel dan tiap irisan dimiringkan sampai bertemu irisan berikutnya:
       tidak ada garis di sambungan, tepi kainnya melengkung mulus. */
    for (let i = 0; i < IRIS; i++) {
      const [x, z] = [i / IRIS, (i + 1) / IRIS];
      const [kiri, kanan] = [Math.round(x * kw + geser), Math.round(z * kw + geser)];
      const lebar = kanan - kiri;
      if (lebar <= 0 || kanan < 0 || kiri > W) continue;
      const lereng = this.diam ? 0 : Math.cos(f(x)) * jauh(x) * Math.min(1.4, this.kuat);
      c.setTransform(1, (naik(z) - naik(x)) / lebar, 0, 1, kiri, naik(x));
      c.drawImage(s, px + x * pw, py, pw / IRIS, ph, 0, 0, lebar, kh);
      c.fillStyle = lereng > 0 ? `rgba(255,246,226,${lereng * 0.17})` : `rgba(48,8,36,${-lereng * 0.3})`;
      c.fillRect(0, 0, lebar, kh);
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  }

  private gambar(t: number) {
    const c = this.ctx;
    const el = this.kanvas;
    if (!c || !this.kini) return;
    const f = Math.min(2, window.devicePixelRatio || 1);
    const [w, h] = [Math.round(el.clientWidth * f), Math.round(el.clientHeight * f)];
    if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    c.clearRect(0, 0, w, h);
    const p = Math.min(1, (t - this.pindah) / 620);
    const halus = 1 - (1 - p) ** 3;
    if (p < 1 && this.lama) this.lembar(this.lama, t, -this.arah * halus * w * 1.04);
    else this.lama = null;
    this.lembar(this.kini, t + 200, this.arah * (1 - halus) * w * 1.04);
  }

  lepas() { this.lepasan = true; cancelAnimationFrame(this.bingkai); this.io.disconnect(); }
}
