import { berkas, BIDANG, KERTAS_BELAKANG, KERTAS_DEPAN, PITA, TANGKAI, type Jenis } from './rangkai';

/* Menggambar buket + kartu nama tamu ke kanvas 1080×1350 untuk disimpan sebagai PNG.
   Semua gambar satu asal dengan halaman, jadi kanvas tidak "tainted". */

export type IsiGambar = { tamu: string; pasangan: string; tanggal: string };

const L = 1080;
const T = 1350;
const SKALA = 1.95;

function muat(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, gagal) => {
    const g = new Image();
    g.onload = () => ok(g);
    g.onerror = () => gagal(new Error(`gagal memuat ${src}`));
    g.src = src;
  });
}

/** Tulis satu baris di tengah; ukuran huruf mengecil sampai muat. */
function tulis(c: CanvasRenderingContext2D, teks: string, y: number, ukuran: number, font: string, maks: number, x = L / 2): void {
  let u = ukuran;
  do { c.font = `${u}px ${font}`; u -= 2; } while (c.measureText(teks).width > maks && u > 16);
  c.fillText(teks, x, y, maks);
}

export async function gambarBuket(isi: IsiGambar): Promise<Blob> {
  const jenis = [...new Set(TANGKAI.map((t) => t.jenis))];
  const [gambar] = await Promise.all([
    Promise.all(jenis.map((j) => muat(berkas(j)))),
    document.fonts.load("40px 'BK Yeseva'"),
    document.fonts.load("40px 'BK Figtree'"),
  ]);
  const peta = new Map<Jenis, HTMLImageElement>(jenis.map((j, i) => [j, gambar[i]]));

  const k = document.createElement('canvas');
  k.width = L; k.height = T;
  const c = k.getContext('2d');
  if (!c) throw new Error('kanvas tidak tersedia');
  c.fillStyle = '#dcedf3';
  c.fillRect(0, 0, L, T);

  c.save();
  c.translate((L - BIDANG.l * SKALA) / 2, 20);
  c.scale(SKALA, SKALA);
  const isiJalur = (b: { d: string; warna: string }) => { c.fillStyle = b.warna; c.fill(new Path2D(b.d)); };
  isiJalur(KERTAS_BELAKANG);
  for (const t of TANGKAI) {
    const g = peta.get(t.jenis);
    if (!g) continue;
    const lebar = (t.tinggi * g.naturalWidth) / g.naturalHeight;
    c.save();
    c.translate(BIDANG.ikatX, BIDANG.ikatY);
    c.rotate((t.sudut * Math.PI) / 180);
    c.drawImage(g, -lebar / 2, BIDANG.ekor - t.tinggi, lebar, t.tinggi);
    c.restore();
  }
  KERTAS_DEPAN.forEach(isiJalur);
  PITA.forEach(isiJalur);
  c.restore();

  c.textAlign = 'center';
  c.fillStyle = '#ffffff';
  c.fillRect(190, 1085, 700, 220);
  c.fillStyle = '#17402d';
  tulis(c, 'Buket dari', 1130, 28, "'BK Figtree', sans-serif", 620);
  tulis(c, isi.tamu, 1188, 54, "'BK Yeseva', serif", 620);
  tulis(c, `untuk ${isi.pasangan}`, 1240, 32, "'BK Figtree', sans-serif", 620);
  if (isi.tanggal) tulis(c, isi.tanggal, 1280, 26, "'BK Figtree', sans-serif", 620);

  return new Promise((ok, gagal) => k.toBlob((b) => (b ? ok(b) : gagal(new Error('gambar kosong'))), 'image/png'));
}
