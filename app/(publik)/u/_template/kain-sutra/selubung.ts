import { Halus, Jala } from './jala';
import { CAHAYA, MATA, Sutra } from './sutra';

/* Selubung sepenuh layar di pembuka: digantung di atas layar, dicubit, ditarik, lalu jatuh. */
const acak = (n: number) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
const jepit = (a: number, b: number, x: number) => Math.max(a, Math.min(b, x));
const DT = 1 / 60;

export class Selubung {
  private readonly sutra: Sutra; private jala!: Jala; private halus!: Halus; private diam!: Float32Array;
  private W = 0; private H = 0; private kain: [number, number] = [1, 1]; private bingkai = 0; private lalu = 0; private sisa = 0; private berat = 0; private genap = false;
  private lepasDari: number | null = null; private umur = 0; private tarikan: { t: number; x: number; y: number } | null = null; private jeda = 2.2;
  dipegang = false;
  constructor(readonly el: HTMLCanvasElement, private readonly tulis: (c: CanvasRenderingContext2D, w: number, h: number) => void) { this.sutra = new Sutra(el); this.ukur(); }

  /** Pasang ulang saat ukuran layar berubah. */
  ukur() {
    const [W, H] = [this.el.clientWidth, this.el.clientHeight];
    if (!W || (W === this.W && Math.abs(H - this.H) < 90) || this.lepasDari !== null) return;
    this.W = W; this.H = H;
    this.el.width = 0; this.el.height = 0;
    this.sutra.ukuran(W, H, Math.min(window.devicePixelRatio || 1, W > 900 ? 1.25 : 1.75));
    const nx = jepit(28, 50, Math.round(W / 15) + 8); const ny = jepit(26, 44, Math.round(H / 20));
    const [L, T] = [W + 70, H * 1.16 + 50];
    const [dx, dy] = [(L * 1.42) / (nx - 1), T / (ny - 1)];
    const j = new Jala({ nx, ny, dx, dy, gravitasi: 1250 });
    for (let b = 0; b < ny; b++) for (let k = 0; k < nx; k++) j.taruh(b * nx + k, -35 + (k / (nx - 1)) * L + Math.sin(k * 2.1) * 3, -44 + b * dy * 0.97, Math.sin(k * 1.35 + Math.sin(b * 0.09 + k * 0.2)) * dx * 0.62 + (acak(k * 3 + b * 91) - 0.5) * 5);
    for (let k = 0; k < nx; k += 2 + Math.floor(acak(k) * 3)) j.m[k] = 0;
    j.m[nx - 1] = 0;
    for (let i = 0; i < 220; i++) j.langkah(DT);
    j.angin = [0, 0, 130];
    this.jala = j; this.diam = j.P.slice(); this.permukaan(W > 900 ? 2 : 3); this.kain = [dx * nx, dy * ny];
    this.cetak();
  }
  private permukaan(f: number) { const { nx, ny } = this.jala.o; this.halus = new Halus(nx, ny, f); this.halus.hitung(this.diam, CAHAYA, 1); this.halus.rekamCetak(this.W, this.H, MATA); }
  /** Cetak ulang tulisan di kain (setelah huruf termuat atau nama berubah). */
  cetak() {
    const c = document.createElement('canvas'); const s = Math.min(2, 2048 / this.W);
    c.width = Math.round(this.W * s); c.height = Math.round(this.H * s);
    const k = c.getContext('2d');
    if (!k) return;
    k.scale(s, s);
    this.tulis(k, this.W, this.H); this.sutra.motif(c);
  }
  mulai() { if (!this.bingkai) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.putar); } }
  henti() { cancelAnimationFrame(this.bingkai); this.bingkai = 0; }

  private putar = (kini: number) => {
    this.bingkai = requestAnimationFrame(this.putar);
    const j = this.jala; const diam = !this.dipegang && this.lepasDari === null && !this.tarikan;
    /* Saat hanya bernapas, cukup setengah laju bingkai. */
    this.genap = !this.genap;
    if (diam && this.genap && kini - this.lalu < 24) return;
    const dt = Math.min(0.05, (kini - this.lalu) / 1000); this.lalu = kini; this.sisa += dt;
    const t0 = performance.now();
    if (diam) { this.jeda -= dt; if (this.jeda <= 0) this.tarikan = { t: 0, x: this.W * 0.56, y: this.H * 0.56 }; }
    if (this.tarikan) this.isyarat(this.tarikan, dt);
    let n = 0;
    while (this.sisa >= DT && n++ < 3) {
      this.sisa -= DT;
      if (this.lepasDari !== null) { this.umur += DT; const jauh = this.umur * j.o.nx * 2.6; for (let k = 0; k < j.o.nx; k++) if (Math.abs(k - this.lepasDari) <= jauh) j.m[k] = 1; }
      j.langkah(DT);
    }
    this.sutra.bersih(); this.sutra.gambar(this.halus.hitung(j.P, CAHAYA, this.berat > 9 ? 5 : 8), { kain: this.kain, bayang: 0.4 });
    /* HP yang kewalahan mendapat permukaan lebih kasar dan ikatan lebih longgar. */
    this.berat = this.berat * 0.9 + (performance.now() - t0) * 0.1;
    if (this.berat > 8 && this.halus.f === 3) { this.permukaan(2); j.putaran = 5; this.berat = 4; }
  };
  /** Kain seperti dicubit pelan supaya tamu tahu ia bisa ditarik. */
  private isyarat(q: { t: number; x: number; y: number }, dt: number) {
    if (q.t === 0) this.cubit(q.x, q.y, 70);
    q.t += dt;
    const p = q.t < 0.9 ? Math.sin((q.t / 0.9) * (Math.PI / 2)) : 1;
    this.jala.tujuan = [q.x + p * 26, q.y + p * 62, 46 * p];
    if (q.t > 1.15) { this.jala.pegang = []; this.tarikan = null; this.jeda = 3.4; }
  }
  private cubit(x: number, y: number, r: number) {
    const j = this.jala; j.pegang = [];
    for (let i = 0; i < j.n; i++) { const [a, b] = [j.P[i * 3] - x, j.P[i * 3 + 1] - y]; const d = Math.hypot(a, b); if (d < r) j.pegang.push({ i, w: Math.sqrt(1 - d / r), dx: a * 0.55, dy: b * 0.55 }); }
  }
  pegang(x: number, y: number) { this.tarikan = null; this.dipegang = true; this.cubit(x, y, jepit(56, 84, this.W * 0.16)); this.jala.tujuan = [x, y, 60]; }
  bawa(x: number, y: number) { this.jala.tujuan = [x, y, 70]; }
  lepasJari() { this.dipegang = false; this.jala.pegang = []; this.jeda = 2.6; }
  /** Lepaskan gantungannya, mulai dari yang terdekat dengan `x`. */
  jatuhkan(x: number) { if (this.lepasDari === null) { this.tarikan = null; this.lepasDari = (jepit(0, this.W, x) / this.W) * (this.jala.o.nx - 1); this.umur = 0; this.jala.angin = [110, 0, 230]; this.jala.gravitasi = 560; this.jala.hambat = 0.008; } }
  tutup() { this.henti(); this.sutra.lepas(); }
}
