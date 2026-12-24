/* Koi: tiap ikan satu gambar lurus yang dipotong melintang lalu dilenggokkan sepanjang tulang punggungnya. */
type Ikan = { x: number; y: number; arah: number; laju: number; fase: number; tx: number; ty: number; ganti: number; im: HTMLImageElement; u: number };
const RUAS = 16;

export class Koi {
  private ikan: Ikan[];
  constructor(gambar: HTMLImageElement[]) {
    this.ikan = gambar.map((im, i) => ({ x: 0.2 + i * 0.3, y: 0.62 + i * 0.12, arah: i * 2.1, laju: 0.1, fase: i * 2, tx: 0.5, ty: 0.7, ganti: 0, im, u: 1 - i * 0.12 }));
  }

  /** Satuan posisi = bagian layar. `jari` = tempat yang didekati, atau null. */
  langkah(dt: number, kini: number, jari: { x: number; y: number } | null, L: number, T: number) {
    this.ikan.forEach((k, i) => {
      if (jari) { const s = kini / 700 + i * 2.1; k.tx = jari.x + Math.cos(s) * 0.13; k.ty = Math.max(0.52, jari.y) + Math.sin(s) * 0.045; } else if (kini > k.ganti) { k.ganti = kini + 2600 + Math.random() * 3200; k.tx = 0.08 + Math.random() * 0.84; k.ty = 0.55 + Math.random() * 0.36; }
      const [dx, dy] = [(k.tx - k.x) * L, (k.ty - k.y) * T * 1.5];
      let beda = Math.atan2(dy, dx) - k.arah;
      beda = Math.atan2(Math.sin(beda), Math.cos(beda));
      k.arah += Math.max(-2.6, Math.min(2.6, beda * 3)) * dt;
      const mau = Math.min(1, Math.hypot(dx, dy) / 130) * (jari ? 150 : 62) + 14;
      k.laju += (mau - k.laju) * dt * 2.4;
      k.x += (Math.cos(k.arah) * k.laju * dt) / L; k.y += (Math.sin(k.arah) * k.laju * dt * 0.62) / T;
      k.y = Math.max(0.51, Math.min(0.97, k.y));
      k.fase += dt * (3.4 + k.laju / 22);
    });
  }

  gambar(c: CanvasRenderingContext2D, L: number, T: number, f: number) {
    for (const k of [...this.ikan].sort((a, b) => a.y - b.y)) {
      const w = Math.min(190, L * 0.4) * k.u * (0.45 + ((k.y - 0.5) / 0.5) * 0.85);
      const h = (w * k.im.height) / k.im.width;
      const [sw, dw] = [k.im.width / RUAS, w / RUAS];
      c.globalAlpha = 0.9;
      for (let i = 0; i < RUAS; i++) {
        const s = 1 - i / RUAS;
        const lenggok = Math.sin(k.fase - s * 3.6) * s * s * h * 0.5;
        const miring = Math.cos(k.fase - s * 3.6) * s * s * -0.55;
        c.setTransform(f, 0, 0, f * 0.78, k.x * L * f, k.y * T * f);
        c.rotate(k.arah);
        c.translate((0.5 - s) * w, lenggok);
        c.transform(1, miring, 0, 1, 0, 0);
        c.drawImage(k.im, i * sw, 0, sw + 0.8, k.im.height, 0, -h / 2, dw + 0.9, h);
      }
    }
    c.globalAlpha = 1;
    c.setTransform(1, 0, 0, 1, 0, 0);
  }
}
