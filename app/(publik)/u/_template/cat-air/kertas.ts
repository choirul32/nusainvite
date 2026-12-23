import type { Titik } from './kuas';

/* Lapisan kertas pembuka: kertas kosong bersketsa pensil menutup sampul asli. Sapuan kuas
   melubangi kertas (destination-out) sehingga sampul di bawahnya tampak, sedangkan lapisan `basah`
   menaruh warna tipis yang mengering. Letak sketsa dibaca dari elemen sampul, jadi selalu sejajar. */

const WARNA = ['234,150,125', '122,160,205', '140,170,120'];
const KERTAS = '#fdf8f1';
const PENSIL = 'rgba(104,94,90,.62)';
const LAMA = 650;

type Tetes = Titik & { r: number; mulai: number; cap: HTMLCanvasElement; putar: number };

/** Cap kuas bertepi tidak rata: tumpukan lingkaran kecil di sekeliling inti. */
function buatCap(benih: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 200;
  const g = c.getContext('2d');
  if (!g) return c;
  const bulat = (x: number, y: number, r: number, a: number) => {
    const w = g.createRadialGradient(x, y, r * 0.55, x, y, r);
    w.addColorStop(0, `rgba(0,0,0,${a})`);
    w.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = w;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
  };
  bulat(100, 100, 74, 0.9);
  for (let i = 0; i < 22; i++) {
    const s = (i / 22) * Math.PI * 2;
    const acak = Math.abs(Math.sin((i + 1) * 12.9898 + benih * 78.233) * 43758.5453) % 1;
    bulat(100 + Math.cos(s) * (52 + acak * 16), 100 + Math.sin(s) * (52 + acak * 16), 14 + acak * 17, 0.6);
  }
  return c;
}

const muat = (src: string) => new Promise<HTMLImageElement | null>((ok) => {
  const g = new Image();
  g.onload = () => ok(g);
  g.onerror = () => ok(null);
  g.src = src;
});

export class Kertas {
  private readonly tutup: CanvasRenderingContext2D;
  private readonly basah: CanvasRenderingContext2D;
  private readonly cap: HTMLCanvasElement[];
  private readonly sketsa = new Map<string, HTMLImageElement | null>();
  private tetes: Tetes[] = [];
  private bingkai = 0;
  private sisaBasah = 0;
  private skala = 1;
  private nomor = 0;

  private constructor(tutup: CanvasRenderingContext2D, basah: CanvasRenderingContext2D) {
    this.tutup = tutup;
    this.basah = basah;
    this.cap = [1, 2, 3, 4].map(buatCap);
  }

  static buat(tutup: HTMLCanvasElement, basah: HTMLCanvasElement): Kertas | null {
    const a = tutup.getContext('2d');
    const b = basah.getContext('2d');
    return a && b ? new Kertas(a, b) : null;
  }

  /** Muat sketsa dan font nama; tidak pernah gagal, paling lama 2,5 detik. */
  async siapkan(sampul: HTMLElement): Promise<void> {
    const src = [...new Set([...sampul.querySelectorAll<HTMLElement>('[data-sketsa]')].map((e) => e.dataset.sketsa ?? ''))];
    const semua = Promise.all([
      ...src.map(async (s) => { this.sketsa.set(s, await muat(s)); }),
      document.fonts.load("italic 40px 'CA Rosarivo'").catch(() => []),
    ]);
    await Promise.race([semua, new Promise((ok) => setTimeout(ok, 2500))]);
  }

  gambar(sampul: HTMLElement, lebar: number, tinggi: number): void {
    const g = this.tutup;
    this.skala = Math.min(window.devicePixelRatio || 1, 2);
    g.canvas.width = Math.round(lebar * this.skala);
    g.canvas.height = Math.round(tinggi * this.skala);
    this.basah.canvas.width = Math.round(lebar / 2);
    this.basah.canvas.height = Math.round(tinggi / 2);
    this.tetes = [];
    g.setTransform(this.skala, 0, 0, this.skala, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = KERTAS;
    g.fillRect(0, 0, lebar, tinggi);
    sampul.querySelectorAll<HTMLElement>('[data-sketsa]').forEach((e) => this.gambarSketsa(e));
    g.strokeStyle = PENSIL;
    g.lineWidth = 1;
    const foto = sampul.querySelector('[data-pensil="lengkung"]')?.getBoundingClientRect();
    if (foto) {
      const r = foto.width / 2;
      g.beginPath();
      g.moveTo(foto.left, foto.bottom);
      g.lineTo(foto.left, foto.top + r);
      g.arc(foto.left + r, foto.top + r, r, Math.PI, 0);
      g.lineTo(foto.right, foto.bottom);
      g.closePath();
      g.stroke();
    }
    sampul.querySelectorAll<HTMLElement>('[data-pensil="tulisan"]').forEach((e) => this.gambarTulisan(e));
  }

  /** Tiap pembungkus memuat separuh gambar; tepi dalamnya memudar bila ada mask (layar lebar). */
  private gambarSketsa(e: HTMLElement): void {
    const gbr = this.sketsa.get(e.dataset.sketsa ?? '');
    const k = e.getBoundingClientRect();
    if (!gbr || k.width < 1) return;
    const kanan = e.dataset.sisi === 'kanan';
    const c = document.createElement('canvas');
    c.width = Math.round(k.width * this.skala);
    c.height = Math.round(k.height * this.skala);
    const g = c.getContext('2d');
    if (!g) return;
    g.drawImage(gbr, kanan ? gbr.width / 2 : 0, 0, gbr.width / 2, gbr.height, 0, 0, c.width, c.height);
    const mask = getComputedStyle(e).maskImage;
    if (mask && mask !== 'none') {
      const w = g.createLinearGradient(kanan ? c.width : 0, 0, kanan ? 0 : c.width, 0);
      w.addColorStop(0.62, '#000');
      w.addColorStop(0.96, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in';
      g.fillStyle = w;
      g.fillRect(0, 0, c.width, c.height);
    }
    this.tutup.drawImage(c, k.left, k.top, k.width, k.height);
  }

  /** Garis luar pensil per kata, mengikuti pemenggalan baris peramban. */
  private gambarTulisan(e: HTMLElement): void {
    const g = this.tutup;
    const jalan = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = jalan.nextNode(); n; n = jalan.nextNode()) {
      const gaya = getComputedStyle(n.parentElement ?? e);
      g.font = `${gaya.fontStyle} ${gaya.fontWeight} ${gaya.fontSize} ${gaya.fontFamily}`;
      const m = g.measureText('Hg');
      const isi = m.fontBoundingBoxAscent + m.fontBoundingBoxDescent;
      for (const kata of (n.nodeValue ?? '').matchAll(/\S+/g)) {
        const jangkau = document.createRange();
        jangkau.setStart(n, kata.index);
        jangkau.setEnd(n, kata.index + kata[0].length);
        const k = jangkau.getBoundingClientRect();
        g.strokeText(kata[0], k.left, k.top + (k.height - isi) / 2 + m.fontBoundingBoxAscent);
      }
    }
  }

  gantiWarna(): void { this.nomor++; }

  teteskan({ x, y }: Titik, r: number): void {
    this.tetes.push({
      x, y, r, mulai: performance.now(), putar: Math.random() * 6.28,
      cap: this.cap[Math.floor(Math.random() * this.cap.length)],
    });
    /* Warna basah ditaruh sekali per tetes; alfa kecil yang ditumpuk tiap bingkai jadi berbintik. */
    const b = this.basah;
    const warna = WARNA[this.nomor % WARNA.length];
    const w = b.createRadialGradient(x / 2, y / 2, 0, x / 2, y / 2, r * 0.6);
    w.addColorStop(0, `rgba(${warna},.15)`);
    w.addColorStop(0.75, `rgba(${warna},.24)`);
    w.addColorStop(1, `rgba(${warna},0)`);
    b.globalCompositeOperation = 'source-over';
    b.fillStyle = w;
    b.fillRect(x / 2 - r, y / 2 - r, r * 2, r * 2);
    if (!this.bingkai) this.bingkai = requestAnimationFrame(this.jalan);
  }

  private readonly jalan = (kini: number): void => {
    const g = this.tutup;
    const b = this.basah;
    /* Cat basah mengering: warnanya berkurang sedikit tiap bingkai. */
    b.globalCompositeOperation = 'destination-out';
    b.fillStyle = 'rgba(0,0,0,.045)';
    b.fillRect(0, 0, b.canvas.width, b.canvas.height);
    g.globalCompositeOperation = 'destination-out';
    if (this.tetes.length > 0) this.sisaBasah = 70;
    this.tetes = this.tetes.filter((t) => {
      const u = Math.min(1, Math.max(0, (kini - t.mulai) / LAMA));
      const r = t.r * (0.55 + 0.75 * (1 - (1 - u) ** 3));
      g.globalAlpha = 0.24;
      g.setTransform(this.skala, 0, 0, this.skala, t.x * this.skala, t.y * this.skala);
      g.rotate(t.putar);
      g.drawImage(t.cap, -r, -r, r * 2, r * 2);
      return u < 1;
    });
    g.globalAlpha = 1;
    this.sisaBasah--;
    if (this.sisaBasah > 0) {
      this.bingkai = requestAnimationFrame(this.jalan);
      return;
    }
    /* Alfa 8-bit tidak pernah turun sampai nol, jadi sisanya dihapus sekaligus. */
    b.clearRect(0, 0, b.canvas.width, b.canvas.height);
    this.bingkai = 0;
  };

  henti(): void {
    cancelAnimationFrame(this.bingkai);
    this.bingkai = 0;
    this.tetes = [];
  }
}
