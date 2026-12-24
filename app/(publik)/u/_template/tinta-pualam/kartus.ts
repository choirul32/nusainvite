/* Tulisan di dalam label bersudut, sebagai topeng untuk shader: hijau = kertas label, merah = tinta huruf. */

export type Label = { topeng: HTMLCanvasElement; /** Kotak label, piksel CSS. */ x: number; y: number; w: number; h: number };

const HURUF = "'TP Young', Georgia, serif";
export const siapHuruf = (teks: string) => (document.fonts?.load(`400 60px 'TP Young'`, teks) ?? Promise.resolve([])).catch(() => []);

/** Pecah nama menjadi baris; "&" berdiri sendiri. `tengah` = letak tengah label dari atas (pecahan tinggi). */
export function kartus(w: number, h: number, baris: string[], tengah: number, titik = 2, maks = 92): Label {
  const topeng = document.createElement('canvas');
  topeng.width = Math.round(w * titik); topeng.height = Math.round(h * titik);
  const c = topeng.getContext('2d');
  const kosong = { topeng, x: 0, y: 0, w, h };
  if (!c) return kosong;
  c.scale(titik, titik);
  c.font = `400 100px ${HURUF}`;
  const terlebar = Math.max(...baris.filter((b) => b !== '&').map((b) => c.measureText(b).width));
  const u = Math.min(maks, ((w - Math.min(96, w * 0.23)) / terlebar) * 100, (h * 0.62) / (baris.length * 1.02));
  const tinggi = baris.map((b) => (b === '&' ? u * 0.78 : u * 1.04));
  const jumlah = tinggi.reduce((a, b) => a + b, 0);
  const [L, T] = [Math.min(w - 26, (terlebar * u) / 100 + Math.min(64, w * 0.17)), jumlah + 40];
  const [x, y] = [(w - L) / 2, Math.max(14, Math.min(h - T - 14, h * tengah - T / 2))];
  /* Label buku: empat sudut terpotong berundak. */
  const s = 13;
  const sudut = (d: number) => {
    const [a, b, e, f] = [x + d, y + d, x + L - d, y + T - d];
    c.beginPath();
    [[a + s, b], [e - s, b], [e - s, b + s * 0.5], [e, b + s * 1.4], [e, f - s * 1.4], [e - s, f - s * 0.5], [e - s, f], [a + s, f], [a + s, f - s * 0.5], [a, f - s * 1.4], [a, b + s * 1.4], [a + s, b + s * 0.5]].forEach(([p, q], i) => (i ? c.lineTo(p, q) : c.moveTo(p, q)));
    c.closePath();
  };
  c.fillStyle = '#0f0'; sudut(0); c.fill();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = '#00f'; c.lineWidth = 1.6; sudut(8); c.stroke(); c.lineWidth = 0.9; sudut(12); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = '#f00';
  let dasar = y + 20;
  baris.forEach((b, i) => {
    const uk = b === '&' ? u * 0.66 : u;
    c.font = `400 ${uk}px ${HURUF}`;
    c.fillText(b, w / 2, dasar + tinggi[i] / 2 + uk * 0.33);
    dasar += tinggi[i];
  });
  return { topeng, x, y, w: L, h: T };
}
