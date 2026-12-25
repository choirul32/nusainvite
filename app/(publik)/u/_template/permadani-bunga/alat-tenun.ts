/* Alat tenun pembuka: lungsin terentang, kain jadi di bawah, satu pita baris yang sedang diisi, teropong, dan batang
   pemadat. Kainnya digambar persis di letak latar sampul, jadi pergantiannya tidak terlihat. Koordinat px CSS. */
export type Keadaan = {
  /** Batas atas kain yang sudah padat. */ F: number;
  /** Tinggi pita yang sedang diisi. */ pita: number;
  /** 0-1: seberapa jauh teropong menyilang. */ u: number;
  arah: 1 | -1;
  /** 0 = baris masih renggang, 1 = padat. */ padat: number;
  /** Jarak batang pemadat dari pita. */ angkat: number;
  /** 0-1: tepi atas bergerigi. */ gerigi: number;
  kibas: number; waktu: number; n: number;
  /** Teropong dan batang terlihat. */ alat: number;
};
const BENANG = ['#a32c30', '#e0a53a', '#f0e2c4', '#5b7d3c', '#3a4f94', '#d47a80'];

export class AlatTenun {
  readonly el = document.createElement('canvas');
  w = 0; h = 0;
  private c: CanvasRenderingContext2D;
  private kain = document.createElement('canvas');
  private dasar = document.createElement('canvas');
  private tangga: number[] = [];
  private d = 1;
  constructor(private g: { utama: HTMLImageElement; teropong: HTMLImageElement; balok: HTMLImageElement; lungsin: HTMLImageElement }) {
    const c = this.el.getContext('2d');
    if (!c) throw new Error('kanvas');
    this.c = c;
  }

  ukuran(w: number, h: number) {
    this.w = w; this.h = h;
    this.d = Math.min(1.5, window.devicePixelRatio || 1);
    for (const k of [this.el, this.kain, this.dasar]) { k.width = Math.round(w * this.d); k.height = Math.round(h * this.d); }
    const { utama, lungsin, balok } = this.g;
    /* Sama dengan `50% 100% / auto max(100%, 700px) repeat-x` milik latar sampul. */
    const s = Math.max(h, 700) / utama.naturalHeight;
    const [dw, dh] = [utama.naturalWidth * s, utama.naturalHeight * s];
    const k = this.kain.getContext('2d');
    const b = this.dasar.getContext('2d');
    if (!k || !b) return;
    k.imageSmoothingQuality = 'high';
    k.setTransform(this.d, 0, 0, this.d, 0, 0); for (let x = (w - dw) / 2 - Math.ceil((w - dw) / 2 / dw) * dw; x < w; x += dw) k.drawImage(utama, x, h - dh, dw, dh);
    b.setTransform(this.d, 0, 0, this.d, 0, 0);
    const pola = b.createPattern(lungsin, 'repeat');
    if (pola) { pola.setTransform(new DOMMatrix().translate((w - dw) / 2, 0).scale(s)); b.fillStyle = pola; b.fillRect(0, 0, w, h); }
    const gl = b.createLinearGradient(0, 0, 0, h);
    gl.addColorStop(0, 'rgba(30,14,10,.62)'); gl.addColorStop(0.16, 'rgba(30,14,10,.12)'); gl.addColorStop(0.6, 'rgba(30,14,10,0)'); gl.addColorStop(1, 'rgba(30,14,10,.4)');
    b.fillStyle = gl; b.fillRect(0, 0, w, h);
    const bw = Math.max(w * 1.12, 460); const bh = (bw * balok.naturalHeight) / balok.naturalWidth;
    b.save(); b.shadowColor = 'rgba(20,8,4,.7)'; b.shadowBlur = 18 * this.d; b.shadowOffsetY = 9 * this.d; b.drawImage(balok, (w - bw) / 2, -bh * 0.35, bw, bh); b.restore();
    let v = 0;
    this.tangga = Array.from({ length: Math.ceil(w / 9) + 1 }, (_, i) => { v += ((i * 7919) % 13) / 6 - 1; v *= 0.86; return Math.round(v * 2.4 + Math.sin(i * 0.37) * 4) * 1.6; });
  }

  gambar(k: Keadaan) {
    const { c, w, h, d } = this;
    if (!w) return;
    c.setTransform(d, 0, 0, d, 0, 0);
    if (k.kibas > 0.002 && k.F < -40) { this.kibaskan(k); return; }
    c.drawImage(this.dasar, 0, 0, w, h);
    const F = k.F;
    c.save();
    c.beginPath();
    if (k.gerigi > 0.02) {
      c.moveTo(0, h); this.tangga.forEach((t, i) => { const y = F + t * k.gerigi; c.lineTo(i * 9, y); c.lineTo(i * 9 + 9, y); }); c.lineTo(w + 9, h);
    } else c.rect(0, F, w, h - F);
    c.clip(); c.drawImage(this.kain, 0, 0, w, h); c.restore();
    c.fillStyle = 'rgba(30,12,8,.34)'; c.fillRect(0, F - 1.5, w, 1.5);

    const X = k.arah > 0 ? k.u * w : (1 - k.u) * w;
    const [x0, l] = k.arah > 0 ? [0, X] : [X, w - X];
    if (k.pita > 1 && l > 1) {
      /* Baris yang baru lewat masih renggang; batang pemadat merapatkannya. */
      const n = Math.max(3, Math.round(k.pita / 5));
      const t = k.pita / n;
      for (let i = 0; i < n; i++) {
        const y = F - (i + 1) * t;
        if (y < -20) break;
        const naik = (1 - k.padat) * (i + 1) * 1.7;
        c.drawImage(this.kain, x0 * d, Math.max(0, y * d), l * d, t * d, x0, y - naik, l, t * (0.78 + 0.22 * k.padat));
        if (k.padat < 0.9) { c.fillStyle = 'rgba(30,12,8,.28)'; c.fillRect(x0, y - naik + t * 0.78, l, 1); }
      }
    }
    if (k.alat <= 0.01) return;
    c.globalAlpha = k.alat;
    const atas = F - k.pita;
    const { balok, teropong } = this.g;
    const bw = Math.max(w * 1.1, 440); const bh = (bw * balok.naturalHeight) / balok.naturalWidth;
    const yb = atas - 26 - k.angkat;
    c.save(); c.shadowColor = 'rgba(20,8,4,.55)'; c.shadowBlur = 12 * d; c.shadowOffsetY = 7 * d; c.drawImage(balok, (w - bw) / 2, yb - bh, bw, bh); c.restore();
    const tw = Math.min(190, w * 0.44); const th = (tw * teropong.naturalHeight) / teropong.naturalWidth;
    const xs = X + k.arah * tw * 0.34; const ys = atas - 6 + Math.sin(k.waktu * 9) * 1.2;
    /* Benang dari ujung baris ke teropong */
    c.lineCap = 'round';
    for (const [lebar, warna, dy] of [[5.4, 'rgba(30,12,8,.45)', 2], [4, BENANG[((k.n % 6) + 6) % 6], 0], [1.2, 'rgba(255,255,255,.35)', -1]] as [number, string, number][]) {
      c.lineWidth = lebar; c.strokeStyle = warna; c.beginPath(); c.moveTo(k.arah > 0 ? -6 : w + 6, F - k.pita * 0.5 + dy); c.quadraticCurveTo((xs + (k.arah > 0 ? 0 : w)) / 2, atas + 3 + dy, xs, ys + dy); c.stroke();
    }
    c.save(); c.translate(xs, ys); c.rotate(k.arah * -0.045); c.shadowColor = 'rgba(20,8,4,.6)'; c.shadowBlur = 10 * d; c.shadowOffsetY = 6 * d; c.drawImage(teropong, -tw / 2, -th / 2, tw, th); c.restore();
    c.globalAlpha = 1;
  }

  /** Kain jadi dikibaskan sekali: lajur tegak naik turun bergelombang dengan terang-gelapnya. */
  private kibaskan(k: Keadaan) {
    const { c, w, h, d } = this;
    const n = 30;
    const l = w / n;
    for (let i = 0; i < n; i++) {
      const a = i * 0.42 - k.waktu * 8.5;
      const y = Math.sin(a) * 8 * k.kibas;
      const x0 = Math.floor(i * l);
      const x1 = Math.ceil((i + 1) * l);
      c.drawImage(this.kain, x0 * d, 0, (x1 - x0) * d, h * d, x0, y - 9 * k.kibas, x1 - x0, h + 18 * k.kibas);
      const s = Math.cos(a) * k.kibas;
      c.fillStyle = s > 0 ? `rgba(255,236,200,${(s * 0.2).toFixed(3)})` : `rgba(24,8,6,${(-s * 0.34).toFixed(3)})`;
      c.fillRect(x0, 0, x1 - x0, h);
    }
  }
}
