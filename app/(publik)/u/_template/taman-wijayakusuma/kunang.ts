/* Mesin kunang-kunang: titik cahaya yang melayang, mendatangi jari, terbang ke satu sasaran, atau menyusun
   tulisan. Satu gambar pendar dipakai semua titik. */

type Titik = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; ganti: number; fase: number; u: number; jenis: 'bebas' | 'sasaran' | 'tulis' | 'habis' };
export type OpsiKunang = { n: number; /** Batas daerah terbang, bagian dari tinggi kanvas. */ atas?: number; bawah?: number; saatTiba?: () => void };

let pendar: HTMLCanvasElement | null = null;
function gambarPendar(): HTMLCanvasElement {
  if (pendar) return pendar;
  const c = document.createElement('canvas');
  c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, '#fffef0'); r.addColorStop(0.1, '#fff3a8'); r.addColorStop(0.28, '#ffe07a88'); r.addColorStop(1, '#ffd25a00');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  }
  pendar = c;
  return c;
}

export class Kunang {
  isi: Titik[] = [];
  jari: { x: number; y: number; t: number } | null = null;
  sasaran = { x: 0, y: 0 };
  private ctx: CanvasRenderingContext2D | null;
  private bingkai = 0;
  private lalu = 0;
  private terlihat = false;
  private l = 0;
  private t = 0;
  private f = 1;
  private io: IntersectionObserver;
  private ro: ResizeObserver;

  constructor(private kanvas: HTMLCanvasElement, private opsi: OpsiKunang) {
    this.ctx = kanvas.getContext('2d');
    this.ro = new ResizeObserver(() => this.ukur());
    this.io = new IntersectionObserver((e) => { this.terlihat = e[e.length - 1].isIntersecting; this.jalan(); });
    this.ukur();
    this.ro.observe(kanvas); this.io.observe(kanvas);
    for (let i = 0; i < opsi.n; i++) this.isi.push(this.buat());
  }

  private acakTujuan(p: { tx: number; ty: number }) {
    const { atas = 0.08, bawah = 0.92 } = this.opsi;
    p.tx = this.l * (0.04 + Math.random() * 0.92); p.ty = this.t * (atas + Math.random() * (bawah - atas));
  }

  private buat(): Titik {
    const p: Titik = { x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, ganti: 0, fase: Math.random() * 6.28, u: 13 + Math.random() * 13, jenis: 'bebas' };
    this.acakTujuan(p); p.x = p.tx; p.y = p.ty;
    return p;
  }

  private ukur() {
    this.f = Math.min(2, window.devicePixelRatio || 1);
    this.l = this.kanvas.clientWidth; this.t = this.kanvas.clientHeight;
    this.kanvas.width = Math.round(this.l * this.f); this.kanvas.height = Math.round(this.t * this.f);
  }

  /** Kunang-kunang bebas di sekitar titik ini terbang ke sasaran. Mengembalikan jumlahnya. */
  panggil(x: number, y: number, r: number): number {
    let n = 0;
    for (const p of this.isi) if (p.jenis === 'bebas' && Math.hypot(p.x - x, p.y - y) < r) { p.jenis = 'sasaran'; p.vx *= 0.3; p.vy *= 0.3; n++; }
    return n;
  }
  /** Kunang-kunang bebas yang paling dekat dengan sasaran. */
  panggilSatu() { const p = this.isi.find((q) => q.jenis === 'bebas'); if (p) p.jenis = 'sasaran'; }

  /** Susun tulisan dari cahaya. Ukuran huruf menyesuaikan lebar kanvas; nama panjang menjadi beberapa baris. */
  tulis(baris: string[], huruf: string, tengah = 0.42) {
    const c = document.createElement('canvas');
    c.width = Math.round(this.l); c.height = Math.round(this.t);
    const g = c.getContext('2d', { willReadFrequently: true });
    if (!g || !c.width) return;
    let u = Math.min(92, this.t * 0.42 / Math.max(1, baris.length - 0.4));
    const pasang = () => { g.font = `700 ${u}px ${huruf}`; };
    pasang();
    while (u > 20 && baris.some((b) => g.measureText(b).width > this.l - 44)) { u -= 2; pasang(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    baris.forEach((b, i) => g.fillText(b, this.l / 2, this.t * tengah + (i - (baris.length - 1) / 2) * u * 1.02));
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const titik: [number, number][] = [];
    const langkah = Math.max(2.4, u / 17);
    for (let y = 0; y < c.height; y += langkah) for (let x = 0; x < c.width; x += langkah) if (d[(Math.floor(y) * c.width + Math.floor(x)) * 4 + 3] > 130) titik.push([x, y]);
    const maks = 760;
    const pilih = titik.length > maks ? titik.filter((_, i) => Math.floor((i * maks) / titik.length) !== Math.floor(((i - 1) * maks) / titik.length)) : titik;
    while (this.isi.length < pilih.length) this.isi.push(this.buat());
    this.isi.forEach((p, i) => { if (i < pilih.length) { p.jenis = 'tulis'; [p.tx, p.ty] = pilih[i]; p.u = Math.max(6.5, langkah * 2.5); p.ganti = performance.now() + (i % 40) * 24; } });
    this.jalan();
  }

  private jalan() {
    if (this.bingkai || !this.terlihat) return;
    this.lalu = performance.now();
    this.bingkai = requestAnimationFrame(this.langkah);
  }

  private langkah = (kini: number) => {
    this.bingkai = 0;
    const c = this.ctx;
    if (!c) return;
    const dt = Math.min(0.04, (kini - this.lalu) / 1000);
    this.lalu = kini;
    if (this.jari && kini - this.jari.t > 2600) this.jari = null;
    c.setTransform(this.f, 0, 0, this.f, 0, 0);
    c.clearRect(0, 0, this.l, this.t);
    c.globalCompositeOperation = 'lighter';
    const im = gambarPendar();
    for (const p of this.isi) {
      if (p.jenis === 'habis') continue;
      let [tx, ty, tarik, redam] = [p.tx, p.ty, 1.1, 1.7];
      if (p.jenis === 'sasaran') { tx = this.sasaran.x; ty = this.sasaran.y; tarik = 13; redam = 4.4; if (Math.hypot(tx - p.x, ty - p.y) < 20) { p.jenis = 'habis'; this.opsi.saatTiba?.(); continue; } } else if (p.jenis === 'tulis') { if (kini > p.ganti) { tarik = 15; redam = 6.4; } } else if (this.jari && Math.hypot(this.jari.x - p.x, this.jari.y - p.y) < 230) { tx = this.jari.x + Math.cos(p.fase * 9) * 46; ty = this.jari.y + Math.sin(p.fase * 7) * 40; tarik = 3; } else if (kini > p.ganti) { p.ganti = kini + 1500 + Math.random() * 3200; this.acakTujuan(p); }
      const gelisah = p.jenis === 'tulis' ? 5 : 62;
      p.vx += ((tx - p.x) * tarik - p.vx * redam + Math.sin(kini / 430 + p.fase * 5) * gelisah) * dt;
      p.vy += ((ty - p.y) * tarik - p.vy * redam + Math.cos(kini / 370 + p.fase * 8) * gelisah) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      const nyala = p.jenis === 'tulis' ? 0.72 + 0.28 * Math.sin(kini / 330 + p.fase) : p.jenis === 'sasaran' ? 1 : 0.35 + 0.65 * Math.max(0, Math.sin(kini / 620 + p.fase));
      c.globalAlpha = nyala;
      const w = p.jenis === 'tulis' ? p.u : p.u * (p.jenis === 'sasaran' ? 2 : 1.6);
      c.drawImage(im, p.x - w / 2, p.y - w / 2, w, w);
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    if (this.terlihat) this.bingkai = requestAnimationFrame(this.langkah);
  };

  lepas() { this.terlihat = false; cancelAnimationFrame(this.bingkai); this.io.disconnect(); this.ro.disconnect(); }
}
