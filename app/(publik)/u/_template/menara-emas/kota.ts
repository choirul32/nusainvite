import { kurangiGerak } from '../popup-jawa/gerak';
import { BARIS, berjendela, KOLOM, PUNCAK } from './pola';

/* Kota berjendela untuk permainan. Menaranya digambar sekali; tiap bingkai hanya jendela yang berubah. */

export class Kota {
  private kini = new Float32Array(KOLOM * BARIS);
  private tuju = new Float32Array(KOLOM * BARIS);
  private tunda = new Float32Array(KOLOM * BARIS);
  private bingkai = 0;
  private lalu = 0;
  private c: CanvasRenderingContext2D | null;
  private ro: ResizeObserver;
  sel = 0;

  constructor(private el: HTMLCanvasElement) {
    this.c = el.getContext('2d');
    this.ro = new ResizeObserver(() => this.semua());
    this.ro.observe(el);
  }

  private semua() {
    const { el, c } = this;
    const l = el.clientWidth;
    if (!c || !l) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    this.sel = l / (KOLOM + 1);
    el.width = Math.round(l * d); el.height = Math.round(el.clientHeight * d);
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, l, el.clientHeight);
    const [s, t] = [this.sel, el.clientHeight];
    const dasar = t - s * 0.4;
    /* Tiap kolom satu tiang batu dengan sirip kuningan; yang di sisi lebih gelap supaya terasa di belakang. */
    for (let x = 0; x < KOLOM; x++) {
      const y = dasar - (BARIS - PUNCAK[x] + 0.55) * s;
      const sisi = x < 3 || x > 13;
      const g = c.createLinearGradient(0, y, 0, dasar);
      g.addColorStop(0, sisi ? '#17362c' : '#2d5a49'); g.addColorStop(1, sisi ? '#0b1d17' : '#12302a');
      c.fillStyle = g; c.fillRect((x + 0.5) * s, y, s + 0.6, dasar - y);
      c.fillStyle = sisi ? '#7a5a26' : '#d6a850';
      c.fillRect((x + 0.5) * s, y - 3, s + 0.6, 3);
      if ((PUNCAK[x - 1] ?? 99) > PUNCAK[x]) c.fillRect((x + 0.5) * s - 1, y - 3, 2.5, dasar - y + 3);
      if ((PUNCAK[x + 1] ?? 99) > PUNCAK[x]) c.fillRect((x + 1.5) * s - 1.5, y - 3, 2.5, dasar - y + 3);
    }
    c.fillStyle = '#d6a850'; c.beginPath(); const px = 9 * s; const py = dasar - (BARIS + 0.55) * s; c.moveTo(px - s * 0.5, py); c.lineTo(px, Math.max(2, py - s * 2.6)); c.lineTo(px + s * 0.5, py); c.fill();
    c.fillRect(0, dasar, l, s * 0.4);
    for (let i = 0; i < this.kini.length; i++) this.satu(i);
  }

  private satu(i: number) {
    const { c, sel: s } = this;
    const [x, y] = [i % KOLOM, Math.floor(i / KOLOM)];
    if (!c || !berjendela(x, y)) return;
    const v = this.kini[i];
    const [px, py, w, h] = [(x + 0.5) * s + s * 0.19, this.el.clientHeight - s * 0.4 - (BARIS - y) * s + s * 0.1, s * 0.62, s * 0.76];
    c.fillStyle = '#07150f'; c.fillRect(px - 1, py - 1, w + 2, h + 2);
    c.globalAlpha = 0.16 + v * 0.84;
    const g = c.createLinearGradient(0, py, 0, py + h);
    g.addColorStop(0, v > 0.02 ? '#fff6d2' : '#4c7a68'); g.addColorStop(1, v > 0.02 ? '#f3b444' : '#1d4436');
    c.fillStyle = g; c.fillRect(px, py, w, h); c.globalAlpha = 1;
  }

  private jalan() {
    if (this.bingkai) return;
    this.lalu = performance.now();
    const cepat = kurangiGerak();
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, Math.max(0, kini - this.lalu) / 1000);
      this.lalu = kini;
      let masih = false;
      for (let i = 0; i < this.kini.length; i++) {
        const [a, b] = [this.kini[i], this.tuju[i]];
        if (a === b) continue;
        masih = true;
        if (!cepat && this.tunda[i] > 0) { this.tunda[i] -= dt; continue; }
        this.kini[i] = cepat ? b : b > a ? Math.min(b, a + dt * 5) : Math.max(b, a - dt * 3.4);
        this.satu(i);
      }
      this.bingkai = masih ? requestAnimationFrame(langkah) : 0;
    };
    this.bingkai = requestAnimationFrame(langkah);
  }

  di(x: number, y: number): number {
    const kolom = Math.floor(x / this.sel - 0.5);
    const baris = BARIS - 1 - Math.floor((this.el.clientHeight - this.sel * 0.4 - y) / this.sel);
    return berjendela(kolom, baris) ? baris * KOLOM + kolom : -1;
  }
  nyala = (i: number) => this.tuju[i] > 0.5;
  atur(i: number, hidup: boolean) { this.tuju[i] = hidup ? 1 : 0; this.tunda[i] = 0; this.jalan(); }
  /** Susun pola dari bawah ke atas, seperti lift yang naik. */
  susun(s: Set<number>) {
    for (let i = 0; i < this.tuju.length; i++) { this.tuju[i] = s.has(i) ? 1 : 0; this.tunda[i] = s.has(i) ? (BARIS - Math.floor(i / KOLOM)) * 0.05 + ((i * 37) % 10) * 0.012 : ((i * 13) % 10) * 0.02; }
    this.jalan();
  }
  jumlah = () => this.tuju.reduce((a, b) => a + (b > 0.5 ? 1 : 0), 0);
  henti() { cancelAnimationFrame(this.bingkai); this.bingkai = 0; this.ro.disconnect(); }
}
