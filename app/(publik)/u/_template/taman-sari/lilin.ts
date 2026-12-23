/* Lukisan satu lilin teratai di kanvas 2D. */

type Cx = CanvasRenderingContext2D;

const KELOPAK: [number, number, number, string][] = [
  [-15, 8, 13, '#d98b86'], [15, 8, 13, '#d98b86'], [-8, 8, 16, '#f0b0a2'], [8, 8, 16, '#f0b0a2'], [0, 8, 13, '#ffd9c4'],
];

/** Bercak cahaya hangat yang dipakai ulang untuk nyala dan pantulannya. */
export function buatSinar(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  if (!g) return c;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,214,130,.95)');
  r.addColorStop(0.18, 'rgba(255,176,80,.5)');
  r.addColorStop(0.5, 'rgba(255,140,50,.14)');
  r.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return c;
}

/** `k` = 0..1 seberapa muncul, `f` = fase kedip, `s` = skala. */
export function gambarLilin(cx: Cx, sinar: HTMLCanvasElement, o: { x: number; y: number; s: number; f: number; k: number; waktu: number; malam: number }): void {
  const { x, y, s, f, k, waktu, malam } = o;
  const kedip = 0.88 + 0.12 * Math.sin(waktu * 9 + f * 5) * Math.sin(waktu * 5.3 + f);
  const a = k * kedip * (0.55 + 0.45 * malam);

  cx.globalCompositeOperation = 'lighter';
  cx.globalAlpha = a * 0.75;
  cx.drawImage(sinar, x - 78 * s, y - 34 * s, 156 * s, 76 * s);
  cx.globalAlpha = a * 0.34;
  for (let j = 0; j < 8; j++) {
    const b = 15 - j * 1.1;
    cx.drawImage(sinar, x - b * s + Math.sin(waktu * 2.2 + j * 0.9 + f) * 2.6 * s, y + (j * 9 - 6) * s, b * 2 * s, 34 * s);
  }

  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = k;
  cx.fillStyle = '#0b3a3a';
  cx.beginPath(); cx.ellipse(x, y + 3 * s, 25 * s, 8 * s, 0, 0, 7); cx.fill();
  for (const [dx, w, h, warna] of KELOPAK) {
    cx.fillStyle = warna;
    cx.beginPath();
    cx.moveTo(x + dx * 0.5 * s, y + 5 * s);
    cx.quadraticCurveTo(x + (dx - w) * s, y - 2 * s, x + dx * 1.25 * s, y - h * 0.75 * s);
    cx.quadraticCurveTo(x + (dx + w) * s, y - 2 * s, x + dx * 0.5 * s, y + 5 * s);
    cx.fill();
  }
  cx.fillStyle = '#fff1d8';
  cx.fillRect(x - 3.4 * s, y - 17 * s, 6.8 * s, 14 * s);
  const g = Math.sin(waktu * 6 + f * 3) * 1.1 * s;
  cx.fillStyle = '#ffb648';
  cx.beginPath();
  cx.moveTo(x + g, y - 33 * s);
  cx.quadraticCurveTo(x + 6 * s, y - 21 * s, x, y - 17 * s);
  cx.quadraticCurveTo(x - 6 * s, y - 21 * s, x + g, y - 33 * s);
  cx.fill();
  cx.fillStyle = '#fffbe8';
  cx.beginPath(); cx.ellipse(x, y - 20.5 * s, 2 * s, 4 * s, 0, 0, 7); cx.fill();
  cx.globalCompositeOperation = 'lighter';
  cx.globalAlpha = a * 0.9;
  cx.drawImage(sinar, x - 30 * s, y - 52 * s, 60 * s, 60 * s);
  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = 1;
}
