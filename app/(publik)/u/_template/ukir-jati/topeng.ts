/** Topeng pahatan: hitam = papan utuh, putih = sudah dipahat. Digambar kecil karena tepinya memang lembut. */
export class Topeng {
  readonly el = document.createElement('canvas');
  private c: CanvasRenderingContext2D | null;
  private s: number;
  private kotak = new Set<number>();
  constructor(readonly w: number, readonly h: number) {
    this.s = Math.min(0.5, 260 / Math.max(w, h));
    this.el.width = Math.round(w * this.s); this.el.height = Math.round(h * this.s);
    this.c = this.el.getContext('2d');
    this.kosong();
  }
  kosong() { this.kotak.clear(); if (this.c) { this.c.fillStyle = '#000'; this.c.fillRect(0, 0, this.el.width, this.el.height); } }
  penuh() { if (this.c) { this.c.fillStyle = '#fff'; this.c.fillRect(0, 0, this.el.width, this.el.height); } }
  /** Satu pahatan berjari-jari `r`; sapuannya memanjang searah gerak. */
  pahat(x: number, y: number, r: number, arah = 0, panjang = 1) {
    const c = this.c;
    if (!c) return;
    c.save(); c.scale(this.s, this.s); c.translate(x, y); c.rotate(arah); c.scale(panjang, 1);
    const g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.72, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.fill(); c.restore();
    this.kotak.add(Math.floor((x / this.w) * 8) + 8 * Math.floor((y / this.h) * 12));
  }
  /** Bagian papan yang sudah tersentuh, 0-1. */
  get luas() { return this.kotak.size / 96; }
}
