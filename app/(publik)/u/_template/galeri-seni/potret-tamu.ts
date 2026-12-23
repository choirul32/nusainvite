import { catMinyak, muatGambar } from './cat-minyak';
import { potong } from './senter';

/* Menyusun foto tamu di dalam bingkai museum + plakat nama ke kanvas 1080×1440 (JPG). Semuanya di
   peramban tamu; foto tidak pernah dikirim ke server. */

const L = 1080;
const T = 1440;
const TEBAL = 150;
/** Irisan sudut bingkai.webp (600 px) dan bagian rel yang menutupi lukisan; sama dengan .gs-bingkai di CSS. */
const IRIS = 102;
const REL = 0.66;

export type IsiPotret = { tamu: string | null; pasangan: string; tanggal: string };

function bingkai(c: CanvasRenderingContext2D, g: HTMLImageElement, x: number, y: number, l: number, t: number): void {
  const u = g.naturalWidth;
  const s = [0, IRIS, u - IRIS, u];
  const dx = [x, x + TEBAL, x + l - TEBAL, x + l];
  const dy = [y, y + TEBAL, y + t - TEBAL, y + t];
  for (let b = 0; b < 3; b++) {
    for (let k = 0; k < 3; k++) {
      if (b === 1 && k === 1) continue;
      c.drawImage(g, s[k], s[b], s[k + 1] - s[k], s[b + 1] - s[b], dx[k], dy[b], dx[k + 1] - dx[k], dy[b + 1] - dy[b]);
    }
  }
}

function tulis(c: CanvasRenderingContext2D, teks: string, y: number, ukuran: number): void {
  let u = ukuran;
  do { c.font = `${u}px 'GS Fell', serif`; u -= 2; } while (c.measureText(teks).width > 620 && u > 18);
  c.fillText(teks, L / 2, y, 620);
}

export async function potretTamu(foto: HTMLImageElement, lukis: boolean, isi: IsiPotret): Promise<Blob> {
  const [rangka] = await Promise.all([muatGambar('/galeri-seni/bingkai.webp'), document.fonts.load("40px 'GS Fell'")]);
  const k = document.createElement('canvas');
  k.width = L; k.height = T;
  const c = k.getContext('2d');
  if (!c) throw new Error('kanvas tidak tersedia');
  const cahaya = c.createRadialGradient(L / 2, 420, 60, L / 2, 560, 1000);
  cahaya.addColorStop(0, '#3d7561');
  cahaya.addColorStop(1, '#0a1d17');
  c.fillStyle = cahaya;
  c.fillRect(0, 0, L, T);

  const [x, y, l, t] = [130, 90, 820, 1050];
  const d = TEBAL * REL;
  const [il, it] = [Math.round(l - d * 2), Math.round(t - d * 2)];
  c.shadowColor = '#000a';
  c.shadowBlur = 60;
  c.shadowOffsetY = 34;
  c.fillRect(x + 6, y + 6, l - 12, t - 12);
  c.shadowColor = 'transparent';
  if (lukis) {
    const b = document.createElement('canvas');
    catMinyak(foto, b, il, it);
    c.drawImage(b, x + d, y + d);
  } else {
    c.drawImage(foto, ...potong(foto.naturalWidth, foto.naturalHeight, il, it), x + d, y + d, il, it);
  }
  bingkai(c, rangka, x, y, l, t);

  const kuning = c.createLinearGradient(200, 1190, 880, 1370);
  kuning.addColorStop(0, '#d3b063');
  kuning.addColorStop(1, '#b08a40');
  c.fillStyle = kuning;
  c.fillRect(200, 1190, 680, 180);
  c.fillStyle = '#1b1306';
  c.textAlign = 'center';
  tulis(c, isi.tamu || 'Tamu kehormatan', 1254, 54);
  tulis(c, `Pernikahan ${isi.pasangan}`, 1304, 32);
  if (isi.tanggal) tulis(c, isi.tanggal, 1344, 28);
  return new Promise((ok, gagal) => k.toBlob((b) => (b ? ok(b) : gagal(new Error('gambar kosong'))), 'image/jpeg', 0.9));
}
