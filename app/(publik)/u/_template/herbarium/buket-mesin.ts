import { DAUN, KUNTUM, TANGKAI, type NamaKuntum, type NamaTangkai } from './aset';

/* Kanvas permainan "Pres buket Anda": bunga bebas digeser, lalu dipres (rebah dan menyatu dengan kertas) dan bisa
   diangkat ke jendela (tembus cahaya). Digambar ulang hanya saat ada yang berubah. */
export const [L, T] = [720, 900];
export type Jenis = `t-${NamaTangkai}` | `b-${NamaKuntum}` | 'b-pakis';
export type Bunga = { j: Jenis; x: number; y: number; r: number; s: number };
/** Tinggi tampil tiap jenis di kanvas. */
const TINGGI = (j: Jenis) => (j === 'b-pakis' ? 250 : j[0] === 't' ? 560 : 165);
export const GAMBAR: Record<Jenis, { src: string; w: number; h: number }> = { 'b-pakis': DAUN, ...Object.fromEntries(Object.entries(TANGKAI).map(([k, v]) => [`t-${k}`, v])), ...Object.fromEntries(Object.entries(KUNTUM).map(([k, v]) => [`b-${k}`, v])) } as Record<Jenis, { src: string; w: number; h: number }>;
export const NAMA: Record<Jenis, string> = { 't-delfin': 'Delfinium', 't-kosmos': 'Kosmos bertangkai', 't-pansy': 'Pansi bertangkai', 't-pakis': 'Pakis panjang', 't-popi': 'Popi bertangkai', 't-lavender': 'Lavender', 't-gandum': 'Gandum', 't-renda': 'Bunga renda', 'b-pansy': 'Pansi', 'b-kosmos': 'Kosmos', 'b-delfin': 'Kuntum biru', 'b-butter': 'Kuntum kuning', 'b-bugenvil': 'Bugenvil', 'b-popi': 'Popi', 'b-nigella': 'Nigela', 'b-pakis': 'Daun pakis' };
export const BAKI: Jenis[] = ['t-delfin', 't-kosmos', 't-popi', 't-lavender', 't-gandum', 't-renda', 't-pakis', 't-pansy', 'b-pansy', 'b-kosmos', 'b-delfin', 'b-butter', 'b-bugenvil', 'b-popi', 'b-nigella', 'b-pakis'];
export const CONTOH: Bunga[] = [
  { j: 't-pakis', x: 250, y: 420, r: -0.5, s: 1.05 }, { j: 't-pakis', x: 500, y: 440, r: 0.55, s: 0.95 }, { j: 't-gandum', x: 420, y: 330, r: 0.22, s: 1.05 }, { j: 't-renda', x: 300, y: 340, r: -0.2, s: 1.05 }, { j: 't-delfin', x: 365, y: 330, r: 0.03, s: 1.1 },
  { j: 't-lavender', x: 215, y: 470, r: -0.72, s: 0.9 }, { j: 't-kosmos', x: 480, y: 390, r: 0.4, s: 1 }, { j: 't-popi', x: 240, y: 380, r: -0.42, s: 1 }, { j: 't-delfin', x: 545, y: 480, r: 0.78, s: 0.85 },
  { j: 'b-pakis', x: 230, y: 610, r: -1.3, s: 1 }, { j: 'b-pakis', x: 500, y: 620, r: 1.4, s: 1 }, { j: 'b-kosmos', x: 330, y: 520, r: 0.3, s: 1.15 }, { j: 'b-pansy', x: 450, y: 560, r: -0.2, s: 1.05 }, { j: 'b-popi', x: 385, y: 655, r: 0.5, s: 1.05 }, { j: 'b-nigella', x: 285, y: 640, r: 0, s: 0.95 }, { j: 'b-bugenvil', x: 485, y: 450, r: 0.7, s: 0.9 }, { j: 'b-butter', x: 395, y: 440, r: 0.2, s: 0.7 }, { j: 'b-delfin', x: 480, y: 690, r: 0.4, s: 0.75 },
];

const muatan = new Map<string, Promise<HTMLImageElement>>();
const muat = (src: string) => { let p = muatan.get(src); if (!p) { p = (async () => { const im = new Image(); im.src = src; await im.decode(); return im; })(); muatan.set(src, p); } return p; };

export class Pres {
  isi: Bunga[] = [];
  pilih = -1;
  /** 0 = baru diletakkan, 1 = sudah dipres. */ rebah = 0;
  /** 0 = di meja, 1 = di depan jendela. */ cahaya = 0;
  private c: CanvasRenderingContext2D;
  private kertas: HTMLImageElement | null = null;
  private im = new Map<Jenis, HTMLImageElement>();
  constructor(c: CanvasRenderingContext2D) { this.c = c; }

  async siapkan() { this.kertas = await muat('/herbarium/isap.webp'); this.gambar(); }
  async tambah(b: Bunga) { if (!this.im.has(b.j)) this.im.set(b.j, await muat(GAMBAR[b.j].src)); this.isi.push(b); this.pilih = this.isi.length - 1; this.gambar(); }
  private ukuran(b: Bunga): [number, number] { const g = GAMBAR[b.j]; const h = TINGGI(b.j) * b.s; return [(h * g.w) / g.h, h]; }

  /** Bunga teratas di titik itu, atau -1. */
  di(x: number, y: number): number {
    for (let i = this.isi.length - 1; i >= 0; i--) {
      const b = this.isi[i]; const [w, h] = this.ukuran(b);
      const [dx, dy] = [x - b.x, y - b.y];
      const [u, v] = [dx * Math.cos(-b.r) - dy * Math.sin(-b.r), dx * Math.sin(-b.r) + dy * Math.cos(-b.r)];
      if (Math.abs(u) < Math.max(38, w * 0.42) && Math.abs(v) < h * 0.5) return i;
    }
    return -1;
  }

  /** Pindahkan bunga terpilih; tidak boleh keluar kertas. */
  pindah(x: number, y: number) { const b = this.isi[this.pilih]; if (!b) return; b.x = Math.max(20, Math.min(L - 20, x)); b.y = Math.max(20, Math.min(T - 20, y)); this.gambar(); }

  gambar(tanda = true) {
    const { c, rebah, cahaya } = this;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#f4ead4'; c.fillRect(0, 0, L, T);
    if (this.kertas) { const h = (this.kertas.naturalHeight / this.kertas.naturalWidth) * L; c.globalAlpha = 0.75 - 0.35 * cahaya; c.drawImage(this.kertas, 0, (T - h) / 2, L, h); c.globalAlpha = 1; }
    if (cahaya) { c.fillStyle = `rgba(255,251,228,${0.72 * cahaya})`; c.fillRect(0, 0, L, T); }
    this.isi.forEach((b, i) => {
      const im = this.im.get(b.j);
      if (!im) return;
      const [w, h] = this.ukuran(b);
      const taruh = (dx: number, dy: number) => { const [a, s] = [Math.cos(b.r), Math.sin(b.r)]; c.setTransform(a, s, -s, a, b.x + dx, b.y + dy); c.drawImage(im, -w / 2, -h / 2, w, h); };
      const angkat = 1 - rebah;
      if (angkat > 0) { c.save(); c.shadowColor = `rgba(60,40,20,${0.42 * angkat})`; c.shadowBlur = 12 * angkat; c.shadowOffsetX = 5 * angkat; c.shadowOffsetY = 9 * angkat; taruh(0, 0); c.restore(); }
      if (rebah > 0) {
        c.globalAlpha = rebah; c.globalCompositeOperation = 'multiply'; taruh(0, 0);
        /* Warna aslinya ditambahkan tipis, supaya tumpukan bunga tidak menjadi gelap. */
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = rebah * (0.62 - 0.34 * cahaya); taruh(0, 0);
        if (cahaya) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.17 * cahaya; taruh(0, 0); }
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      }
      if (tanda && i === this.pilih && !rebah) {
        const [a, s] = [Math.cos(b.r), Math.sin(b.r)]; c.setTransform(a, s, -s, a, b.x, b.y);
        c.strokeStyle = '#5c2a52'; c.lineWidth = 3; c.setLineDash([12, 9]); c.strokeRect(-Math.max(w, 60) / 2 - 8, -h / 2 - 8, Math.max(w, 60) + 16, h + 16); c.setLineDash([]);
      }
    });
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
}
