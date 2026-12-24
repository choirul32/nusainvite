/* Mesin kelopak dan butiran jatuh di kanvas: satu kanvas untuk semua butir, jadi jauh lebih ringan
   daripada puluhan elemen beranimasi. Berhenti sendiri saat kanvas tidak terlihat, dan mengurangi
   jumlah butir bila perangkat tidak kuat. */

export type Butir = { src: string; /** Ukuran terkecil dan terbesar (px CSS). */ ukuran: [number, number]; bobot?: number };
export type OpsiTaburan = {
  butir: Butir[];
  /** Butir yang terus jatuh; 0 = hanya ledakan. */
  jumlah: number;
  /** Laju jatuh px/detik. */
  turun?: [number, number];
  /** Dorongan angin px/detik. */
  angin?: number;
};

type Isi = {
  g: number; x: number; y: number; vx: number; vy: number; u: number; putar: number; vputar: number;
  balik: number; vbalik: number; ayun: number; fase: number; sekali: boolean;
};

const acak = (a: number, b: number) => a + Math.random() * (b - a);

export class Taburan {
  private ctx: CanvasRenderingContext2D | null;
  private gambar: (HTMLImageElement | null)[] = [];
  private isi: Isi[] = [];
  private l = 0;
  private t = 0;
  private dpr = 1;
  private bingkai = 0;
  private lalu = 0;
  private lambat = 0;
  private batas: number;
  private terlihat = true;
  private jalan = false;
  private io: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, private opsi: OpsiTaburan) {
    this.ctx = kanvas.getContext('2d');
    this.batas = opsi.jumlah;
    this.gambar = opsi.butir.map((b, i) => {
      const im = new Image();
      im.onload = () => { this.gambar[i] = im; };
      im.src = b.src;
      return null;
    });
    this.io = new IntersectionObserver((d) => { this.terlihat = d[d.length - 1].isIntersecting; this.atur(); });
    this.ro = new ResizeObserver(() => this.ukur());
    this.io.observe(kanvas);
    this.ro.observe(kanvas);
    this.ukur();
  }

  private ukur() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.l = this.kanvas.clientWidth;
    this.t = this.kanvas.clientHeight;
    this.kanvas.width = Math.round(this.l * this.dpr);
    this.kanvas.height = Math.round(this.t * this.dpr);
  }

  private pilih(): number {
    const b = this.opsi.butir;
    let r = Math.random() * b.reduce((a, x) => a + (x.bobot ?? 1), 0);
    for (let i = 0; i < b.length; i++) { r -= b[i].bobot ?? 1; if (r <= 0) return i; }
    return 0;
  }

  private buat(sekali: boolean): Isi {
    const g = this.pilih();
    const [a, b] = this.opsi.turun ?? [38, 80];
    return {
      g, x: acak(-20, this.l + 20), y: acak(-60, -20), vx: 0, vy: acak(a, b), u: acak(...this.opsi.butir[g].ukuran),
      putar: acak(0, 6.28), vputar: acak(-1.2, 1.2), balik: acak(0, 6.28), vbalik: acak(1.2, 3.4), ayun: acak(12, 38), fase: acak(0, 6.28), sekali,
    };
  }

  /** Mulai menabur; `awal` true = layar langsung berisi butir di berbagai ketinggian. */
  mulai(awal = false) {
    this.jalan = true;
    if (awal) for (let i = 0; i < this.batas; i++) this.isi.push({ ...this.buat(false), y: acak(-20, this.t) });
    this.atur();
  }

  henti() { this.jalan = false; }

  /** Semburan dari satu titik (px CSS di dalam kanvas). `arah` radian; tanpa itu ke segala arah. */
  ledak(x: number, y: number, n: number, laju = 260, arah?: number) {
    for (let i = 0; i < n; i++) {
      const s = arah === undefined ? acak(0, 6.28) : arah + acak(-0.6, 0.6);
      const v = laju * acak(0.35, 1.15);
      this.isi.push({ ...this.buat(true), x, y, vx: Math.cos(s) * v, vy: Math.sin(s) * v });
    }
    this.atur();
  }

  private atur() {
    const perlu = this.terlihat && !document.hidden && (this.jalan || this.isi.length > 0);
    if (perlu && !this.bingkai) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.langkah); }
    if (!perlu && this.bingkai) { cancelAnimationFrame(this.bingkai); this.bingkai = 0; }
  }

  private langkah = (kini: number) => {
    this.bingkai = 0;
    const c = this.ctx;
    if (!c) return;
    const jarak = kini - this.lalu;
    const dt = Math.min(0.05, jarak / 1000);
    this.lalu = kini;
    /* Dua detik terus-menerus di bawah ±40 fps: kurangi butir sepertiga. */
    this.lambat = jarak > 25 && jarak < 200 ? this.lambat + jarak : Math.max(0, this.lambat - jarak * 2);
    if (this.lambat > 2000 && this.batas > 6) { this.batas = Math.floor(this.batas * 0.66); this.lambat = 0; }

    if (this.jalan && this.isi.filter((p) => !p.sekali).length < this.batas && Math.random() < dt * this.batas * 0.35) this.isi.push(this.buat(false));

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.kanvas.width, this.kanvas.height);
    const akhir = this.opsi.turun?.[1] ?? 80;
    const angin = this.opsi.angin ?? 0;
    this.isi = this.isi.filter((p) => {
      if (p.sekali) {
        p.vx *= 1 - 1.6 * dt;
        p.vy += (akhir * 1.4 - p.vy) * 1.8 * dt;
      }
      p.fase += dt * 1.6;
      p.x += (p.vx + angin + Math.sin(p.fase) * p.ayun) * dt;
      p.y += p.vy * dt;
      p.putar += p.vputar * dt;
      p.balik += p.vbalik * dt;
      const im = this.gambar[p.g];
      if (im) {
        const lebar = Math.cos(p.balik);
        const s = Math.sin(p.putar);
        const k = Math.cos(p.putar);
        const f = this.dpr;
        c.setTransform(k * lebar * f, s * lebar * f, -s * f, k * f, p.x * f, p.y * f);
        const w = p.u;
        const h = (p.u * im.height) / im.width;
        c.drawImage(im, -w / 2, -h / 2, w, h);
      }
      return p.y < this.t + 60 && p.x > -120 && p.x < this.l + 120;
    });
    this.atur();
  };

  lepas() {
    cancelAnimationFrame(this.bingkai);
    this.jalan = false;
    this.isi = [];
    this.io.disconnect();
    this.ro.disconnect();
  }
}
