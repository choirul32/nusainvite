/* Isi kolam yang bergerak: koi yang mendekat saat air diketuk, melati yang ditabur dengan usapan,
   dan kunang-kunang saat malam. Digambar di kanvas lilin, di bawah lilin doa. */

type Cx = CanvasRenderingContext2D;
type Koi = { x: number; y: number; arah: number; laju: number; f: number; gambar: number };
type Melati = { x: number; y: number; vx: number; vy: number; putar: number; lahir: number };

const MAKS_MELATI = 60;
const UMUR_MELATI = 6;
const PEMIKAT = 5;
const IRIS = 10;

/** Selisih sudut terpendek dari `a` ke `b` (-PI..PI). */
export const selisihArah = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export class Satwa {
  private koi: Koi[] = [0, 1, 2].map((i) => ({ x: 0.25 + i * 0.25, y: 0.55 + (i % 2) * 0.22, arah: i * 2.1, laju: 0, f: i * 1.7, gambar: i % 2 }));
  private melati: Melati[] = [];
  private umpan: [number, number, number] | null = null;
  private W = 1;
  private H = 1;

  /** Koordinat koi disimpan 0..1 supaya tetap di kolam saat layar diputar. */
  ukur(W: number, H: number): void { this.W = W; this.H = H; }

  panggil(x: number, y: number, waktu: number): void { this.umpan = [x, y, waktu]; }

  tabur(x: number, y: number, vx: number, vy: number, waktu: number): void {
    if (this.melati.length >= MAKS_MELATI) this.melati.shift();
    this.melati.push({ x, y, vx: vx * 0.25 + (Math.random() - 0.5) * 30, vy: vy * 0.25 + (Math.random() - 0.5) * 24, putar: Math.random() * 6, lahir: waktu });
  }

  langkah(dt: number, waktu: number): void {
    const { W, H } = this;
    if (this.umpan && waktu - this.umpan[2] > PEMIKAT) this.umpan = null;
    this.koi.forEach((k, i) => {
      const x = k.x * W;
      const y = k.y * H;
      let tuju = k.arah + Math.sin(waktu * 0.4 + k.f * 3) * 0.6;
      let cepat = 22;
      if (this.umpan) {
        /* Tiap koi menuju titik berbeda di sekitar ketukan supaya tidak bertumpuk. */
        const ux = this.umpan[0] + Math.cos(i * 2.1) * 34;
        const uy = this.umpan[1] + Math.sin(i * 2.1) * 26;
        const jauh = Math.hypot(ux - x, uy - y);
        if (jauh > 18) tuju = Math.atan2(uy - y, ux - x);
        cepat = Math.min(120, 14 + jauh * 0.9);
      } else if (x < 40 || x > W - 40 || y < H * 0.4 || y > H * 0.94) {
        tuju = Math.atan2(H * 0.68 - y, W / 2 - x);
      }
      k.arah += selisihArah(k.arah, tuju) * Math.min(1, dt * 2.2);
      k.laju += (cepat - k.laju) * Math.min(1, dt * 2);
      k.x = (x + Math.cos(k.arah) * k.laju * dt) / W;
      k.y = (y + Math.sin(k.arah) * k.laju * dt * 0.75) / H;
      k.f += dt * (0.5 + k.laju * 0.05);
    });
    for (const m of this.melati) {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.vx *= 1 - dt * 1.4;
      m.vy *= 1 - dt * 1.4;
    }
    this.melati = this.melati.filter((m) => waktu - m.lahir < UMUR_MELATI);
  }

  gambarKoi(cx: Cx, gambar: HTMLImageElement[], ada: number): void {
    if (ada <= 0 || gambar.length < 2) return;
    const L = Math.min(92, Math.max(70, this.W * 0.2));
    for (const k of this.koi) {
      const im = gambar[k.gambar];
      const T = (L * im.naturalHeight) / im.naturalWidth;
      const iris = im.naturalWidth / IRIS;
      cx.save();
      cx.translate(k.x * this.W, k.y * this.H);
      cx.scale(1, 0.8);
      cx.rotate(k.arah);
      cx.globalAlpha = ada * 0.8;
      /* Gambar menghadap kanan; ekor (kiri) mengibas lebih lebar daripada kepala. */
      for (let i = 0; i < IRIS; i++) {
        const ekor = (1 - i / IRIS) ** 2;
        cx.drawImage(im, i * iris, 0, iris, im.naturalHeight, (i / IRIS - 0.5) * L, -T / 2 + Math.sin(k.f * 5 - i * 0.55) * ekor * 7, L / IRIS + 0.6, T);
      }
      cx.restore();
    }
    cx.globalAlpha = 1;
  }

  gambarMelati(cx: Cx, waktu: number): void {
    for (const m of this.melati) {
      const umur = waktu - m.lahir;
      cx.save();
      cx.globalAlpha = Math.min(1, umur * 6, (UMUR_MELATI - umur) / 1.5);
      cx.translate(m.x, m.y + Math.sin(waktu * 1.6 + m.putar) * 1.5);
      cx.scale(1, 0.72);
      cx.rotate(m.putar + umur * 0.25);
      cx.fillStyle = '#fff6e4';
      cx.beginPath();
      for (let i = 0; i < 5; i++) {
        const s = (i / 5) * Math.PI * 2;
        cx.moveTo(0, 0);
        cx.ellipse(Math.cos(s) * 5, Math.sin(s) * 5, 4.6, 2.7, s, 0, Math.PI * 2);
      }
      cx.fill();
      cx.fillStyle = '#e9b95a';
      cx.beginPath(); cx.arc(0, 0, 1.8, 0, 7); cx.fill();
      cx.restore();
    }
  }

  gambarKunang(cx: Cx, sinar: HTMLCanvasElement, malam: number, waktu: number): void {
    if (malam < 0.4) return;
    cx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const f = i * 2.399;
      const x = (0.5 + 0.48 * Math.sin(waktu * 0.07 + f * 1.3)) * this.W + Math.sin(waktu * 0.6 + f) * 16;
      const y = (0.5 + 0.34 * Math.sin(waktu * 0.09 + f * 2.1)) * this.H + Math.cos(waktu * 0.5 + f) * 12;
      const nyala = Math.max(0, Math.sin(waktu * 1.3 + f * 4)) ** 2;
      cx.globalAlpha = (malam - 0.4) * 1.5 * nyala;
      const r = 5 + (i % 3) * 2;
      cx.drawImage(sinar, x - r, y - r, r * 2, r * 2);
    }
    cx.globalCompositeOperation = 'source-over';
    cx.globalAlpha = 1;
  }
}
