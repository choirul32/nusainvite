/* Segelas limun di kanvas: permukaan dari deret pegas, pancuran dari kendi, es dan irisan limun yang ikut
   terombang-ambing. Digambar bersudut supaya senada dengan lukisannya. Koordinat 200 x 260. */

export const LEBAR = 200;
export const TINGGI = 260;
const N = 22;
const [ATAS, DASAR, KIRI, KANAN, LEKUK] = [44, 240, 34, 166, 17];
/** Titik pancuran jatuh ke gelas dan tempat ia keluar dari cerat. */
const [JATUH, CERAT] = [104, { x: 128, y: -6 }];

type Benda = { x: number; vx: number; a: number; va: number; u: number; jenis: 0 | 1 };

export class Gelas {
  isi = 0.06;
  tuang = false;
  sedot = false;
  private h = new Float32Array(N);
  private v = new Float32Array(N);
  private alir = 0;
  private butir: { x: number; y: number; vx: number; vy: number }[] = [];
  private benda: Benda[] = [{ x: 70, vx: 0, a: 0.3, va: 0, u: 15, jenis: 0 }, { x: 122, vx: 0, a: -0.5, va: 0, u: 13, jenis: 0 }, { x: 96, vx: 0, a: 0.2, va: 0, u: 17, jenis: 1 }];

  /** Goyangkan permukaan; dipakai saat gelas diketuk. */
  goyang(k: number) { for (let i = 0; i < N; i++) this.v[i] += (i / (N - 1) - 0.5) * k; }

  private permukaan = () => DASAR - 6 - this.isi * (DASAR - ATAS - 22);
  private tinggi(x: number) { const p = ((x - KIRI) / (KANAN - KIRI)) * (N - 1); const i = Math.max(0, Math.min(N - 2, Math.floor(p))); return this.h[i] + (this.h[i + 1] - this.h[i]) * (p - i); }

  /** Majukan `dt` detik; false = semuanya sudah tenang. */
  langkah(dt: number): boolean {
    this.alir += ((this.tuang ? 1 : 0) - this.alir) * (1 - Math.exp(-dt * (this.tuang ? 7 : 16)));
    if (this.alir > 0.6) this.isi = Math.min(1, this.isi + dt * 0.42 * this.alir);
    if (this.sedot) this.isi = Math.max(0.06, this.isi - dt * 0.72);
    const y0 = this.permukaan();
    if (this.alir > 0.5) {
      const p = Math.round(((JATUH - KIRI) / (KANAN - KIRI)) * (N - 1));
      this.v[p] += (90 + Math.random() * 160) * dt * 6; this.v[p + 1] -= 60 * dt * 6;
      if (Math.random() < dt * 26) this.butir.push({ x: JATUH, y: y0 - 2, vx: (Math.random() - 0.5) * 120, vy: -70 - Math.random() * 90 });
    }
    /* `tuang` ikut dihitung: bingkai pertama bisa berjarak hampir 0 ms, saat alirannya belum terasa. */
    let ramai = this.tuang || this.alir > 0.02 || this.sedot || this.butir.length > 0;
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < N; i++) {
        const kiri = this.h[Math.max(0, i - 1)]; const kanan = this.h[Math.min(N - 1, i + 1)];
        this.v[i] += ((kiri + kanan - 2 * this.h[i]) * 460 - this.h[i] * 34 - this.v[i] * 2.1) * dt * 0.5;
      }
      for (let i = 0; i < N; i++) this.h[i] = Math.max(-13, Math.min(13, this.h[i] + this.v[i] * dt * 0.5));
    }
    for (let i = 0; i < N; i++) if (Math.abs(this.v[i]) > 1.2 || Math.abs(this.h[i]) > 0.25) ramai = true;
    for (const b of this.benda) {
      const lereng = this.tinggi(b.x + 8) - this.tinggi(b.x - 8);
      b.vx += (-lereng * 9 - b.vx * 1.6) * dt; b.x += b.vx * dt;
      const [a, z] = [KIRI + LEKUK + b.u, KANAN - LEKUK - b.u];
      if (b.x < a || b.x > z) { b.x = Math.max(a, Math.min(z, b.x)); b.vx *= -0.5; }
      b.va += (-lereng * 0.22 - b.va * 1.8 - b.a * 1.5) * dt; b.a += b.va * dt;
    }
    for (const p of this.butir) { p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    this.butir = this.butir.filter((p) => p.y < y0 + 4);
    return ramai;
  }

  gambar(c: CanvasRenderingContext2D, skala: number) {
    c.setTransform(skala, 0, 0, skala, 0, 0);
    c.clearRect(0, 0, LEBAR, TINGGI);
    const y0 = this.permukaan();
    const sisi = (y: number) => ((y - ATAS) / (DASAR - ATAS)) * LEKUK;
    /* Pancuran */
    if (this.alir > 0.03) {
      const l = 7.5 * this.alir;
      c.beginPath(); c.moveTo(CERAT.x - l * 0.7, CERAT.y); c.quadraticCurveTo(JATUH + 5, CERAT.y + 12, JATUH - l * 0.6, y0 + 4); c.lineTo(JATUH + l * 0.6, y0 + 4); c.quadraticCurveTo(JATUH + 13, CERAT.y + 20, CERAT.x + l * 0.4, CERAT.y + 7); c.closePath();
      c.fillStyle = '#f7cf4e'; c.fill();
    }
    c.save();
    c.beginPath(); c.moveTo(KIRI + 4, ATAS); c.lineTo(KANAN - 4, ATAS); c.lineTo(KANAN - LEKUK - 4, DASAR - 6); c.lineTo(KIRI + LEKUK + 4, DASAR - 6); c.closePath(); c.clip();
    c.beginPath(); c.moveTo(KIRI, DASAR);
    for (let i = 0; i < N; i++) c.lineTo(KIRI + (i / (N - 1)) * (KANAN - KIRI), y0 + this.h[i]);
    c.lineTo(KANAN, DASAR); c.closePath();
    const g = c.createLinearGradient(0, y0, 0, DASAR); g.addColorStop(0, '#fbe07c'); g.addColorStop(1, '#eba92b');
    c.fillStyle = g; c.fill();
    c.strokeStyle = '#fff6cf'; c.lineWidth = 2.4; c.beginPath();
    for (let i = 0; i < N; i++) c.lineTo(KIRI + (i / (N - 1)) * (KANAN - KIRI), y0 + this.h[i]);
    c.stroke();
    if (this.isi > 0.14) for (const b of this.benda) {
      c.save(); c.translate(b.x, y0 + this.tinggi(b.x) + b.u * 0.45); c.rotate(b.a);
      if (b.jenis === 0) {
        c.fillStyle = '#ffffffa8'; c.strokeStyle = '#fff'; c.lineWidth = 1.6; c.beginPath(); c.rect(-b.u, -b.u, b.u * 2, b.u * 2); c.fill(); c.stroke();
        c.fillStyle = '#ffffff70'; c.beginPath(); c.moveTo(-b.u, -b.u); c.lineTo(b.u, -b.u); c.lineTo(-b.u, b.u); c.fill();
      } else {
        c.fillStyle = '#f2b522'; c.beginPath(); for (let i = 0; i < 8; i++) c.lineTo(Math.cos((i / 8) * 6.283) * b.u * 1.15, Math.sin((i / 8) * 6.283) * b.u * 1.15); c.fill();
        c.fillStyle = '#fff3b8'; for (let i = 0; i < 8; i++) { const [p, q] = [(i / 8) * 6.283 + 0.09, ((i + 1) / 8) * 6.283 - 0.09]; c.beginPath(); c.moveTo(Math.cos((p + q) / 2) * 2, Math.sin((p + q) / 2) * 2); c.lineTo(Math.cos(p) * b.u * 0.9, Math.sin(p) * b.u * 0.9); c.lineTo(Math.cos(q) * b.u * 0.9, Math.sin(q) * b.u * 0.9); c.fill(); }
      }
      c.restore();
    }
    c.restore();
    c.fillStyle = '#f7cf4e'; for (const p of this.butir) c.fillRect(p.x - 1.8, p.y - 1.8, 3.6, 3.6);
    /* Kaca bersegi */
    const bidang = (a: number, b: number, w: string) => { c.beginPath(); c.moveTo(KIRI + (KANAN - KIRI) * a, ATAS); c.lineTo(KIRI + (KANAN - KIRI) * b, ATAS); const [p, q] = [KIRI + LEKUK, KANAN - LEKUK]; c.lineTo(p + (q - p) * b, DASAR); c.lineTo(p + (q - p) * a, DASAR); c.closePath(); c.fillStyle = w; c.fill(); };
    bidang(0, 0.2, '#ffffff4d'); bidang(0.2, 0.27, '#ffffff80'); bidang(0.72, 0.86, '#ffffff33'); bidang(0.86, 1, '#8a5a1f26');
    c.strokeStyle = '#7d6a4c'; c.lineWidth = 2.6; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(KIRI, ATAS); c.lineTo(KIRI + LEKUK, DASAR); c.lineTo(KANAN - LEKUK, DASAR); c.lineTo(KANAN, ATAS); c.closePath(); c.stroke();
    c.strokeStyle = '#fffdf4'; c.lineWidth = 5; c.beginPath(); c.moveTo(KIRI + sisi(DASAR - 5) + 4, DASAR - 5); c.lineTo(KANAN - LEKUK - 4, DASAR - 5); c.stroke();
  }
}
