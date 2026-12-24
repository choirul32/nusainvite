import { antre, kerapatan } from './cetak';
import { buatSprit, jalurBatas, jejak, lukisCelah, lukisEmas, lukisKeping, lukisPendar, muatMotif, type Isi, type Lukisan, type OpsiLukis, type Resep, type Sprit } from './glasir';
import { cariBatas, diDalam, type Batas, type Jalur, type Keping, type Pecahan, type Titik } from './retak';

/* Keping lepas yang bisa diseret sampai menempel. Kanvas hanya digambar ulang selama ada yang bergerak. */

type Butir = { k: Keping; s: Sprit; muka: OpsiLukis; /** Geseran dari tempat asalnya. */ x: number; y: number; r: number; vx: number; vy: number; vr: number; tx: number; ty: number; tr: number; pas: boolean; tunda: number; angkat: number };
export type Susunan = {
  p: Pecahan; /** Letak kotak pecahan di kanvas. */ geser: Titik; resep: Resep; tebal: number; emas: number;
  /** Geseran awal tiap keping, atau null bila sudah menempel dari awal. */ sebar: (k: Keping, i: number) => { x: number; y: number; r: number } | null;
};
export type OpsiRakit = {
  susun: (l: number, t: number) => Susunan; motif: Isi[]; gambar?: () => Promise<Lukisan>;
  /** Jarak lepas yang masih ditarik ke tempatnya, px. */ magnet: number;
  siap?: () => void; saatAngkat?: () => void; saatPas?: (sudah: number, semua: number, x: number, y: number) => void;
  /** Warna latar di tempat ubin yang belum terisi. */ alas?: boolean;
};
const LAJU = 420;

export class Rakit {
  private c: CanvasRenderingContext2D | null;
  private butir: Butir[] = [];
  private batas: (Batas & { j: Jalur[]; sejak: number })[] = [];
  private s: Susunan | null = null;
  private motif: Lukisan = {};
  private dasar = document.createElement('canvas');
  private kotor = true;
  private bingkai = 0; private lalu = 0; private D = kerapatan();
  private l = 0; private t = 0; private hidup = true;
  private pegang: { i: number; dx: number; dy: number; x0: number; y0: number; jauh: number } | null = null;
  private pendar = { dari: 0, lama: 0 };
  private ro: ResizeObserver;

  constructor(private el: HTMLCanvasElement, private o: OpsiRakit) {
    this.c = el.getContext('2d');
    this.ro = new ResizeObserver(() => { void this.siapkan(); });
    this.ro.observe(el);
  }

  private async siapkan() {
    const [l, t] = [this.el.clientWidth, this.el.clientHeight];
    if (!l || !t || (Math.abs(l - this.l) < 2 && Math.abs(t - this.t) < 2)) return;
    this.l = l; this.t = t;
    this.motif = { ...(await muatMotif(this.o.motif)), ...(this.o.gambar ? await this.o.gambar() : {}) };
    if (!this.hidup || l !== this.l || t !== this.t) return;
    const lama = this.butir;
    this.s = this.o.susun(l, t);
    const { p, resep, tebal, sebar } = this.s;
    this.dasar.width = this.el.width = Math.round(l * this.D); this.dasar.height = this.el.height = Math.round(t * this.D);
    const isi: Butir[] = [];
    /* Sprit dicetak bergiliran supaya halaman tidak tersendat. */
    p.keping.forEach((k, i) => antre(() => {
      if (!this.hidup || l !== this.l) return;
      const jenis = resep.isi(k, i);
      const muka: OpsiLukis = { isi: jenis, motif: this.motif, i, lebar: resep.lebar, pucat: resep.pucat?.(k, i), bentang: jenis === 'burung' ? resep.bentang : undefined };
      const a = lama[i]?.pas ? null : sebar(k, i);
      isi[i] = { k, muka, s: buatSprit(k, muka, this.D, tebal), x: a?.x ?? 0, y: a?.y ?? 0, r: a?.r ?? 0, vx: 0, vy: 0, vr: 0, tx: a?.x ?? 0, ty: a?.y ?? 0, tr: a?.r ?? 0, pas: !a, tunda: 0, angkat: 0 };
      if (i < p.keping.length - 1) return;
      this.butir = isi;
      this.batas = cariBatas(p.keping).map((b) => ({ ...b, j: jalurBatas(b), sejak: isi[b.a].pas && isi[b.b].pas ? -9e9 : 0 }));
      this.kotor = true; this.jalan(); this.o.siap?.();
    }));
  }

  private jalan() { if (!this.bingkai && this.hidup) { this.lalu = performance.now(); this.bingkai = requestAnimationFrame(this.langkah); } }

  /** Keping teratas di titik (x, y) kanvas yang belum menempel. */
  private cari(x: number, y: number): number {
    if (!this.s) return -1;
    const [gx, gy] = this.s.geser;
    for (let i = this.butir.length - 1; i >= 0; i--) {
      const b = this.butir[i];
      if (b.pas) continue;
      const [dx, dy] = [x - gx - b.k.x - b.x, y - gy - b.k.y - b.y];
      const [co, si] = [Math.cos(-b.r), Math.sin(-b.r)];
      if (diDalam(b.k.p, b.k.x + dx * co - dy * si, b.k.y + dx * si + dy * co)) return i;
    }
    return -1;
  }
  private dekat(x: number, y: number): number {
    let i = this.cari(x, y);
    /* Jari gemuk: ambil keping lepas terdekat bila tidak tepat kena. */
    if (i < 0 && this.s) { let j = 34; this.butir.forEach((b, n) => { if (b.pas || !this.s) return; const d = Math.hypot(b.k.x + b.x + this.s.geser[0] - x, b.k.y + b.y + this.s.geser[1] - y) - Math.sqrt(b.k.luas) / 2.2; if (d < j) { j = d; i = n; } }); }
    return i;
  }
  kena(x: number, y: number) { return this.dekat(x, y) >= 0; }
  tekan(x: number, y: number): boolean {
    const i = this.dekat(x, y);
    if (i < 0) return false;
    const b = this.butir[i];
    b.tunda = 0;
    this.pegang = { i, dx: b.x - x, dy: b.y - y, x0: x, y0: y, jauh: 0 };
    this.o.saatAngkat?.();
    this.jalan();
    return true;
  }
  geser(x: number, y: number) {
    const q = this.pegang;
    if (!q) return;
    const b = this.butir[q.i];
    q.jauh = Math.max(q.jauh, Math.hypot(x - q.x0, y - q.y0));
    b.tx = q.dx + x; b.ty = q.dy + y;
    /* Makin dekat ke tempatnya, makin lurus. */
    const d = Math.hypot(b.tx, b.ty);
    b.tr = b.tr * Math.min(1, d / 90);
    this.jalan();
    if (d < 20) this.lepas();
  }
  lepas() {
    const q = this.pegang;
    if (!q) return;
    this.pegang = null;
    const b = this.butir[q.i];
    if (q.jauh < 9 || Math.hypot(b.tx, b.ty) < this.o.magnet) { b.tx = 0; b.ty = 0; b.tr = 0; }
    this.jalan();
  }
  get memegang() { return this.pegang !== null; }
  /** Tempelkan keping lepas berikutnya. false bila sudah habis. */
  bantu(): boolean {
    const b = this.butir.find((x) => !x.pas && (x.tx || x.ty));
    if (!b) return false;
    b.tx = 0; b.ty = 0; b.tr = 0; this.jalan();
    return true;
  }
  /** Semua keping pulang bergiliran dalam `lama` detik. */
  semua(lama: number) {
    this.pegang = null;
    const sisa = this.butir.filter((b) => !b.pas).sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
    sisa.forEach((b, i) => { b.tx = 0; b.ty = 0; b.tr = 0; b.tunda = (i / Math.max(1, sisa.length)) * lama; });
    this.jalan();
  }
  /** Semua urat berpendar lalu tenang. */
  nyalakan(lama = 1100) { this.pendar = { dari: performance.now(), lama }; this.jalan(); }

  private langkah = (kini: number) => {
    const dt = Math.min(0.04, Math.max(0, kini - this.lalu) / 1000);
    this.lalu = kini;
    this.bingkai = 0;
    let gerak = dt === 0 || this.kotor || this.pegang !== null;
    this.butir.forEach((b, i) => {
      if (b.pas) return;
      if (b.tunda > 0) { b.tunda -= dt; gerak = true; return; }
      const dipegang = this.pegang?.i === i;
      const [K, R] = dipegang ? [420, 34] : [150, 19];
      b.vx += ((b.tx - b.x) * K - b.vx * R) * dt; b.vy += ((b.ty - b.y) * K - b.vy * R) * dt; b.vr += ((b.tr - b.r) * 120 - b.vr * 18) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt;
      b.angkat += ((dipegang ? 1 : 0) - b.angkat) * (1 - Math.exp(-dt * 14));
      if (!b.tx && !b.ty && Math.hypot(b.x, b.y) < 3 && Math.abs(b.r) < 0.03) this.tempel(i, kini);
      if (Math.hypot(b.vx, b.vy) > 1 || Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) > 0.4 || b.angkat > 0.01) gerak = true;
    });
    if (this.kotor) gerak = true;
    for (const b of this.batas) if (b.sejak && kini - b.sejak < 900) gerak = true;
    if (kini < this.pendar.dari + this.pendar.lama) gerak = true;
    this.gambar(kini);
    if (gerak && this.hidup) this.bingkai = requestAnimationFrame(this.langkah);
  };

  private tempel(i: number, kini: number) {
    const b = this.butir[i];
    Object.assign(b, { x: 0, y: 0, r: 0, pas: true });
    for (const q of this.batas) if (!q.sejak && this.butir[q.a].pas && this.butir[q.b].pas) q.sejak = kini;
    this.kotor = true;
    const g = this.s?.geser ?? [0, 0];
    this.o.saatPas?.(this.butir.filter((x) => x.pas).length, this.butir.length, b.k.x + g[0], b.k.y + g[1]);
  }

  private lukisDasar() {
    const c = this.dasar.getContext('2d');
    if (!c || !this.s) return;
    const D = this.D;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.dasar.width, this.dasar.height);
    c.setTransform(D, 0, 0, D, this.s.geser[0] * D, this.s.geser[1] * D);
    const pas = this.butir.filter((b) => b.pas);
    if (this.o.alas) { c.save(); c.setLineDash([5, 7]); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,244,214,.75)'; for (const b of this.butir) if (!b.pas) { jejak(c, b.k.p); c.fillStyle = 'rgba(18,28,58,.24)'; c.fill(); c.stroke(); } c.restore(); }
    for (const { s, k } of pas) c.drawImage(s.g, k.x - s.ox, k.y - s.oy, s.w, s.h);
    for (const b of pas) lukisKeping(c, b.k, b.muka);
    lukisCelah(c, this.batas.filter((b) => b.sejak).map((b) => ({ t: b.t })));
    this.kotor = false;
  }

  private gambar(kini: number) {
    const c = this.c;
    if (!c || !this.s || !this.butir.length) return;
    if (this.kotor) this.lukisDasar();
    const D = this.D; const { geser, emas, p } = this.s;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.el.width, this.el.height); c.drawImage(this.dasar, 0, 0);
    c.setTransform(D, 0, 0, D, geser[0] * D, geser[1] * D);
    const [w, h] = [Math.max(...p.keping.map((k) => k.x)) * 1.2, Math.max(...p.keping.map((k) => k.y)) * 1.2];
    const isi = this.batas.filter((b) => b.sejak).flatMap((b) => b.j.map((j) => ({ ...j, mulai: -((kini - b.sejak) / 1000) * LAJU })));
    if (isi.length) lukisEmas(c, isi, 0, { lebar: emas, w, h, pendar: true });
    const u = (kini - this.pendar.dari) / (this.pendar.lama || 1);
    if (u > 0 && u < 1) lukisPendar(c, p.jalur, Math.sin(u * Math.PI) ** 0.8, emas);
    const q = this.pegang;
    if (q) { const b = this.butir[q.i]; c.save(); c.setLineDash([7, 7]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,226,150,.95)'; jejak(c, b.k.p); c.stroke(); c.restore(); }
    const urut = this.butir.map((b, i) => i).filter((i) => !this.butir[i].pas).sort((a, b) => this.butir[a].angkat - this.butir[b].angkat);
    for (const i of urut) {
      const b = this.butir[i];
      c.save(); c.translate(b.k.x + b.x, b.k.y + b.y - b.angkat * 8); c.rotate(b.r); const z = 1 + b.angkat * 0.05; c.scale(z, z);
      c.drawImage(b.s.g, -b.s.ox, -b.s.oy, b.s.w, b.s.h); c.restore();
    }
  }
  henti() { this.hidup = false; cancelAnimationFrame(this.bingkai); this.ro.disconnect(); }
}
