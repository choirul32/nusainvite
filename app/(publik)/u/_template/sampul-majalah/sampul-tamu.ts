import { potong } from '../galeri-seni/senter';
import { ukurNama } from './lipat';

/* Menyusun foto tamu menjadi sampul majalah 1080×1440 (JPG). Semuanya di peramban tamu; foto tidak
   pernah dikirim ke server. */

const L = 1080;
const T = 1440;
const BIRU = '#1f3fd8';

export type IsiSampul = { tamu: string | null; pasangan: string; tanggal: string };

function teks(c: CanvasRenderingContext2D, isi: string, x: number, y: number, ukuran: number, lebar: number, huruf = 'MJ Instrument', tebal = 600): void {
  let u = ukuran;
  do { c.font = `${tebal} ${u}px '${huruf}', sans-serif`; u -= 2; } while (c.measureText(isi).width > lebar && u > 16);
  c.fillText(isi, x, y, lebar);
}

export async function sampulTamu(foto: HTMLImageElement, biru: boolean, isi: IsiSampul): Promise<Blob> {
  await Promise.all([document.fonts.load("40px 'MJ Abril'"), document.fonts.load("600 40px 'MJ Instrument'")]);
  const k = document.createElement('canvas');
  k.width = L;
  k.height = T;
  const c = k.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('kanvas tidak tersedia');
  /* Judul dihitung dulu: foto mulai di bawahnya supaya wajah tidak tertutup nama. */
  const { baris, ukuran } = ukurNama(isi.tamu ?? 'Sahabat', 30, 4);
  const u = (ukuran / 100) * L;
  const atas = Math.round(Math.min(460, 60 + baris.length * u * 0.92));
  c.fillStyle = BIRU;
  c.fillRect(0, 0, L, T);
  c.drawImage(foto, ...potong(foto.naturalWidth, foto.naturalHeight, L, T - atas), 0, atas, L, T - atas);
  if (biru) {
    /* Dua tinta: bayangan biru tua, bagian terang putih. */
    const d = c.getImageData(0, atas, L, T - atas);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.min(1, Math.max(0, ((d.data[i] * 0.299 + d.data[i + 1] * 0.587 + d.data[i + 2] * 0.114) / 255 - 0.04) * 1.12));
      d.data[i] = 10 + 245 * v;
      d.data[i + 1] = 24 + 231 * v;
      d.data[i + 2] = 118 + 137 * v;
    }
    c.putImageData(d, 0, atas);
  }
  for (const [dari, sampai, kuat] of [[atas - 2, atas + 230, 1], [T, T - 560, 0.94]]) {
    const g = c.createLinearGradient(0, dari, 0, sampai);
    g.addColorStop(0, `rgba(31,63,216,${kuat})`);
    g.addColorStop(1, 'rgba(31,63,216,0)');
    c.fillStyle = g;
    c.fillRect(0, Math.min(dari, sampai), L, Math.abs(sampai - dari));
  }

  c.fillStyle = '#fff';
  c.textBaseline = 'alphabetic';
  teks(c, isi.tanggal || 'Edisi pernikahan', 54, 78, 32, 560);
  c.textAlign = 'right';
  teks(c, 'Edisi tamu', L - 54, 78, 32, 360);
  c.textAlign = 'center';
  let y = 100;
  for (const b of baris) {
    y += u * 0.8;
    teks(c, b, L / 2, y, u, L - 90, 'MJ Abril', 400);
    y += u * 0.12;
  }

  c.textAlign = 'left';
  teks(c, 'Tamu istimewa di pernikahan', 54, 1258, 38, 700);
  teks(c, isi.pasangan, 54, 1358, 92, 690, 'MJ Abril', 400);
  c.fillRect(L - 270, 1236, 216, 140);
  c.fillStyle = '#10121c';
  for (let x = L - 250, i = 0; x < L - 78; i++) {
    const t = [3, 6, 3, 9, 4, 3, 7][(i * 5) % 7];
    c.fillRect(x, 1254, t, 104);
    x += t + [4, 7, 3, 5][i % 4];
  }
  return new Promise((ok, gagal) => k.toBlob((b) => (b ? ok(b) : gagal(new Error('gambar kosong'))), 'image/jpeg', 0.9));
}
