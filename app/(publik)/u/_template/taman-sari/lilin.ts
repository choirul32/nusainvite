/* Lukisan satu lilin doa: wadah daun berisi melati (gambar) dengan nyala dan pantulan dari kanvas. */

type Cx = CanvasRenderingContext2D;

/** Bercak cahaya hangat yang dipakai ulang untuk nyala, pantulan, dan kunang-kunang. */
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

type Opsi = { x: number; y: number; s: number; f: number; k: number; waktu: number; malam: number };

/** `k` = 0..1 seberapa muncul, `f` = fase kedip, `s` = skala. Ujung sumbu ada di y - 36s. */
export function gambarLilin(cx: Cx, sinar: HTMLCanvasElement, teratai: HTMLImageElement | null, o: Opsi): void {
  const { x, y, s, f, k, waktu, malam } = o;
  const kedip = 0.88 + 0.12 * Math.sin(waktu * 9 + f * 5) * Math.sin(waktu * 5.3 + f);
  const a = k * kedip * (0.55 + 0.45 * malam);

  cx.globalCompositeOperation = 'lighter';
  cx.globalAlpha = a * 0.75;
  cx.drawImage(sinar, x - 78 * s, y - 30 * s, 156 * s, 84 * s);
  cx.globalAlpha = a * 0.34;
  for (let j = 0; j < 8; j++) {
    const b = 15 - j * 1.1;
    cx.drawImage(sinar, x - b * s + Math.sin(waktu * 2.2 + j * 0.9 + f) * 2.6 * s, y + (j * 9 + 2) * s, b * 2 * s, 34 * s);
  }
  cx.globalCompositeOperation = 'source-over';

  if (teratai) {
    cx.globalAlpha = k;
    cx.drawImage(teratai, x - 27 * s, y - 36 * s, 54 * s, 50 * s);
    cx.globalAlpha = k * malam * 0.32;
    cx.fillStyle = '#062530';
    cx.beginPath(); cx.ellipse(x, y + 4 * s, 26 * s, 10 * s, 0, 0, 7); cx.fill();
  }

  cx.globalAlpha = k;
  const g = Math.sin(waktu * 6 + f * 3) * 1.1 * s;
  cx.fillStyle = '#ffb648';
  cx.beginPath();
  cx.moveTo(x + g, y - 50 * s);
  cx.quadraticCurveTo(x + 5.5 * s, y - 38 * s, x, y - 34 * s);
  cx.quadraticCurveTo(x - 5.5 * s, y - 38 * s, x + g, y - 50 * s);
  cx.fill();
  cx.fillStyle = '#fffbe8';
  cx.beginPath(); cx.ellipse(x, y - 37.5 * s, 1.8 * s, 3.6 * s, 0, 0, 7); cx.fill();
  cx.globalCompositeOperation = 'lighter';
  cx.globalAlpha = a * 0.9;
  cx.drawImage(sinar, x - 32 * s, y - 70 * s, 64 * s, 64 * s);
  cx.globalCompositeOperation = 'source-over';
  cx.globalAlpha = 1;
}
