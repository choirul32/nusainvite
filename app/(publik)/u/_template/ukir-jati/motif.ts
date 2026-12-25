import type { Rupa, Susunan } from './mesin';

/* Menyusun ukiran dari keping peta tinggi: daun, bunga, burung, dan empat pita tepi. Semua ukuran dalam piksel CSS. */

export type Kode = 'kayu' | 'emas' | 'merah' | 'hijau' | 'kapur';
const WARNA: Record<Kode, string> = { kayu: '#000', emas: '#f00', merah: '#0f0', hijau: '#00f', kapur: '#fff' };
/** Letak di lembar 3x3 (petak 360) dan ukuran isinya; sisi terpanjang selalu 348. */
export const KEPING = { helai: [0, 85, 348], lengkung: [1, 112, 348], tiga: [2, 227, 348], api: [3, 122, 348], bintang: [4, 305, 348], kuncup: [5, 140, 348], burung: [6, 348, 200], polong: [7, 167, 348], ketupat: [8, 332, 348] } as const;
export type NamaKeping = keyof typeof KEPING;
export const PITA = { sulur: 0, patran: 1, tumpal: 2, awan: 3 } as const;
export type NamaPita = keyof typeof PITA;
const [LP, TP] = [1240, 176];

export type Bahan = { keping: HTMLImageElement; pita: HTMLImageElement; /** Gambar relief utuh untuk bentuk yang memakainya. */ lukisan?: HTMLImageElement; warna?: HTMLImageElement };
const simpanan = new Map<string, Promise<HTMLImageElement>>();
export function muat(nama: string): Promise<HTMLImageElement> {
  let p = simpanan.get(nama);
  if (!p) {
    p = new Promise<HTMLImageElement>((r, j) => { const im = new Image(); im.onload = () => r(im); im.onerror = () => { simpanan.delete(nama); j(new Error(nama)); }; im.src = `/ukir-jati/${nama}.webp`; }).then(async (im) => { await im.decode?.().catch(() => {}); return im; });
    simpanan.set(nama, p);
  }
  return p;
}
export const bahan = async (): Promise<Bahan> => { const [keping, pita] = await Promise.all([muat('t-keping'), muat('t-pita')]); return { keping, pita }; };

const kanvas = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = Math.max(1, Math.ceil(w)); k.height = Math.max(1, Math.ceil(h)); const c = k.getContext('2d'); if (!c) throw new Error('kanvas'); return [k, c] as const; };
const abu = (v: number) => { const x = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${x},${x},${x})`; };
export type Titik = [number, number];
/** Persegi bersudut undak: bingkai khas template ini. */
export const undak = (x: number, y: number, w: number, h: number, s = 12): Titik[] => [[x + s, y], [x + w - s, y], [x + w - s, y + s], [x + w, y + s], [x + w, y + h - s], [x + w - s, y + h - s], [x + w - s, y + h], [x + s, y + h], [x + s, y + h - s], [x, y + h - s], [x, y + s], [x + s, y + s]];
/** Persegi dengan sudut terpotong miring. */
export const potong = (x: number, y: number, w: number, h: number, s = 14): Titik[] => [[x + s, y], [x + w - s, y], [x + w, y + s], [x + w, y + h - s], [x + w - s, y + h], [x + s, y + h], [x, y + h - s], [x, y + s]];

/* Dua kanvas coretan dipakai bergantian untuk semua keping; membuat kanvas baru per daun jauh lebih mahal. */
const coretan: (readonly [HTMLCanvasElement, CanvasRenderingContext2D])[] = [];
function coret(i: number, w: number, h: number): CanvasRenderingContext2D {
  let k = coretan[i];
  if (!k || k[0].width < w || k[0].height < h) { k = kanvas(Math.max(w, k?.[0].width ?? 0), Math.max(h, k?.[0].height ?? 0)); coretan[i] = k; }
  const c = k[1];
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w + 1, h + 1);
  return c;
}
type Tempel = (c: CanvasRenderingContext2D, letak: (x: number, y: number, w: number, h: number) => void) => void;

type OpsiKeping = { kode?: Kode; /** 0-1: seberapa menonjol. */ tinggi?: number; balik?: boolean; /** Titik tumpu: 'pangkal' = ujung bawah. */ tumpu?: 'pangkal' | 'tengah' };

export class Meja {
  readonly tinggi: HTMLCanvasElement;
  readonly cat: HTMLCanvasElement;
  readonly t: CanvasRenderingContext2D;
  readonly c: CanvasRenderingContext2D;
  constructor(readonly w: number, readonly h: number, readonly titik: number, readonly b: Bahan, lanjut?: Susunan) {
    [this.tinggi, this.t] = kanvas(w * titik, h * titik);
    [this.cat, this.c] = kanvas((w * titik) / 2, (h * titik) / 2);
    if (lanjut) { this.t.drawImage(lanjut.tinggi, 0, 0); this.c.drawImage(lanjut.cat, 0, 0); this.t.scale(titik, titik); this.c.scale(titik / 2, titik / 2); return; }
    this.t.fillStyle = '#000'; this.t.fillRect(0, 0, this.tinggi.width, this.tinggi.height);
    this.t.scale(titik, titik); this.c.scale(titik / 2, titik / 2);
    this.t.imageSmoothingQuality = 'high';
  }
  jadi(rupa: Rupa): Susunan { return { w: this.w, h: this.h, tinggi: this.tinggi, cat: this.cat, rupa }; }
  private jejak(c: CanvasRenderingContext2D, p: Titik[]) { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }

  /** Bidang datar setinggi `v`. */
  bidang(p: Titik[], v: number, kode: Kode = 'kayu') {
    this.jejak(this.t, p); this.t.fillStyle = abu(v); this.t.fill();
    this.jejak(this.c, p); this.c.fillStyle = WARNA[kode]; this.c.fill();
  }
  /** Lis: dari `v0` di tepi luar naik atau turun ke `v1`, selebar `l` ke dalam. */
  lis(p: Titik[], l: number, v0: number, v1: number, kode?: Kode) {
    const n = Math.max(2, Math.round(l * 1.5));
    for (const c of [this.t, this.c]) { c.save(); this.jejak(c, p); c.clip(); c.lineJoin = 'miter'; }
    for (let i = n; i >= 1; i--) { this.jejak(this.t, p); this.t.strokeStyle = abu(v0 + (v1 - v0) * (i / n)); this.t.lineWidth = (l * 2 * i) / n; this.t.stroke(); }
    if (kode) { this.jejak(this.c, p); this.c.strokeStyle = WARNA[kode]; this.c.lineWidth = l * 2; this.c.stroke(); }
    this.t.restore(); this.c.restore();
  }
  bolong(p: Titik[]) {
    this.jejak(this.t, p); this.t.fillStyle = '#000'; this.t.fill();
    this.c.save(); this.c.globalCompositeOperation = 'destination-out'; this.jejak(this.c, p); this.c.fill(); this.c.restore();
  }
  private cap(im: HTMLImageElement, s: [number, number, number, number], w: number, h: number, tinggi: number, kode: Kode, gambar: Tempel) {
    const z = this.titik;
    const [aw, ah] = [Math.ceil(w * z), Math.ceil(h * z)];
    const a = coret(0, aw, ah);
    a.drawImage(im, ...s, 0, 0, aw, ah);
    if (tinggi < 1) { a.globalCompositeOperation = 'source-atop'; a.fillStyle = `rgba(0,0,0,${1 - tinggi})`; a.fillRect(0, 0, aw, ah); }
    gambar(this.t, (x, y, l, t) => this.t.drawImage(a.canvas, 0, 0, aw, ah, x, y, l, t));
    const [dw, dh] = [Math.ceil(aw / 2), Math.ceil(ah / 2)];
    const d = coret(1, dw, dh);
    d.drawImage(im, ...s, 0, 0, dw, dh); d.globalCompositeOperation = 'source-atop'; d.fillStyle = WARNA[kode]; d.fillRect(0, 0, dw, dh);
    gambar(this.c, (x, y, l, t) => this.c.drawImage(d.canvas, 0, 0, dw, dh, x, y, l, t));
  }
  /** Satu keping ukir. (x, y) = pangkal atau tengahnya, `p` = panjang, `r` = derajat dari tegak lurus. */
  taruh(nama: NamaKeping, x: number, y: number, p: number, r = 0, { kode = 'kayu', tinggi = 1, balik = false, tumpu = 'pangkal' }: OpsiKeping = {}) {
    const [i, iw, ih] = KEPING[nama];
    const f = p / 348;
    const [w, h] = [iw * f, ih * f];
    this.cap(this.b.keping, [(i % 3) * 360 + (360 - iw) / 2, Math.floor(i / 3) * 360 + (360 - ih) / 2, iw, ih], w, h, tinggi, kode, (c, letak) => {
      c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 180); if (balik) c.scale(-1, 1);
      letak(-w / 2, tumpu === 'pangkal' ? -h : -h / 2, w, h); c.restore();
    });
  }
  /** Pita tepi di dalam kotak; `putar` 0 atas, 1 kanan, 2 bawah, 3 kiri. Sudutnya bertemu miring. */
  pita(nama: NamaPita, x: number, y: number, p: number, l: number, { putar = 0, kode = 'kayu' as Kode, tinggi = 1, serong = true, mulai = 0 } = {}) {
    const f = l / TP;
    const satu = LP * f;
    for (const c of [this.t, this.c]) {
      c.save(); c.translate(x, y); c.rotate((putar * Math.PI) / 2);
      c.beginPath(); if (serong) { c.moveTo(0, 0); c.lineTo(p, 0); c.lineTo(p - l, l); c.lineTo(l, l); } else c.rect(0, 0, p, l); c.closePath(); c.clip();
    }
    /* Pita disambung dengan bayangan cerminnya, dimulai dari tengah supaya kedua sudutnya sama. */
    const awal = p / 2 - satu * (Math.ceil(p / 2 / satu) + mulai);
    for (let i = 0, a = awal; a < p; i++, a += satu) {
      if (a + satu < 0) continue;
      this.cap(this.b.pita, [0, PITA[nama] * TP, LP, TP], satu, l, tinggi, kode, (c, letak) => { c.save(); if (i % 2) { c.translate(a + satu, 0); c.scale(-1, 1); letak(0, 0, satu, l); } else letak(a, 0, satu, l); c.restore(); });
    }
    this.t.restore(); this.c.restore();
  }
  /** Tangkai yang menggelembung di tengah, mengikuti titik-titik lengkungnya. */
  tangkai(p: Titik[], l: number, tinggi = 0.9, kode: Kode = 'kayu') {
    const garis = (c: CanvasRenderingContext2D) => { c.beginPath(); c.moveTo(...p[0]); for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(...p[i], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[p.length - 1]); c.stroke(); };
    this.t.lineCap = this.c.lineCap = 'butt';
    for (let k = 0; k <= 6; k++) { this.t.strokeStyle = abu(tinggi * (0.35 + 0.65 * Math.sin(((k + 1) / 7) * 1.57))); this.t.lineWidth = l * (1 - k / 7); garis(this.t); }
    this.c.strokeStyle = WARNA[kode]; this.c.lineWidth = l; garis(this.c);
  }
  /** Peta tinggi utuh sebagai isi satu kotak, dipotong seperti object-fit: cover. */
  lukisan(im: HTMLImageElement, x: number, y: number, w: number, h: number, warna?: HTMLImageElement) {
    const f = Math.max(w / im.width, h / im.height);
    const [a, b] = [w / f, h / f];
    this.t.drawImage(im, (im.width - a) / 2, (im.height - b) / 2, a, b, x, y, w, h);
    this.c.fillStyle = '#000'; this.c.fillRect(x, y, w, h);
    if (warna) { const s = warna.width / im.width; this.c.drawImage(warna, ((im.width - a) / 2) * s, ((im.height - b) / 2) * s, a * s, b * s, x, y, w, h); }
  }
  /** Huruf timbul berlereng (diukir), rata tengah. */
  huruf(baris: string[], cx: number, y: number, ukuran: number, { huruf = "'UJ Almendra'", jarak = 1.04, v0 = 0.2, v1 = 1, kode = 'emas' as Kode, gemuk = 0 } = {}) {
    for (const [c, dasar] of [[this.t, true], [this.c, false]] as const) {
      c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `700 ${ukuran}px ${huruf}, Georgia, serif`; c.lineJoin = 'miter'; c.miterLimit = 3;
      baris.forEach((b, i) => {
        const yy = y + i * ukuran * jarak;
        if (!dasar) { c.fillStyle = c.strokeStyle = WARNA[kode]; c.lineWidth = 2 + gemuk; c.strokeText(b, cx, yy); c.fillText(b, cx, yy); return; }
        /* Lerengnya dibuat dari garis yang makin tipis dan makin tinggi. */
        const n = 7; const l = ukuran * 0.06 + gemuk;
        for (let k = 0; k <= n; k++) { c.strokeStyle = c.fillStyle = abu(v0 + (v1 - v0) * (k / n)); if (k < n) { c.lineWidth = l * (1 - k / n); c.strokeText(b, cx, yy); } c.fillText(b, cx, yy); }
      });
      c.restore();
    }
  }
}
