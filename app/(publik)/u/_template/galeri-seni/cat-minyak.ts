import { potong } from './senter';

/* Mengubah foto menjadi "lukisan cat minyak" di peramban: penapis Kuwahara (warna diratakan per sapuan,
   tepi tetap tajam) memakai tabel jumlah, dicampur foto asli supaya wajah tetap dikenali, lalu diberi
   serat kanvas. Foto harus satu asal dengan halaman (/api/gambar). */

export function muatGambar(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, gagal) => {
    const g = new Image();
    g.onload = () => ok(g);
    g.onerror = () => gagal(new Error('gambar gagal dimuat'));
    g.src = src;
  });
}

const CAMPUR = 0.8;

function saring(p: Uint8ClampedArray, l: number, t: number, r: number): void {
  const L = l + 1;
  /* Tabel jumlah: merah, hijau, biru, terang, terang kuadrat. */
  const s = Array.from({ length: 5 }, () => new Float64Array(L * (t + 1)));
  for (let y = 0; y < t; y++) {
    const baris = [0, 0, 0, 0, 0];
    for (let x = 0; x < l; x++) {
      const i = (y * l + x) * 4;
      const v = p[i] * 0.299 + p[i + 1] * 0.587 + p[i + 2] * 0.114;
      const nilai = [p[i], p[i + 1], p[i + 2], v, v * v];
      const j = (y + 1) * L + x + 1;
      for (let k = 0; k < 5; k++) { baris[k] += nilai[k]; s[k][j] = s[k][j - L] + baris[k]; }
    }
  }
  for (let y = 0; y < t; y++) {
    for (let x = 0; x < l; x++) {
      let terkecil = Infinity;
      let a = 0, b = 0, c = 0, d = 0, n = 1;
      for (let q = 0; q < 4; q++) {
        const x0 = Math.max(0, q & 1 ? x : x - r);
        const x1 = Math.min(l, (q & 1 ? x + r : x) + 1);
        const y0 = Math.max(0, q & 2 ? y : y - r) * L;
        const y1 = Math.min(t, (q & 2 ? y + r : y) + 1) * L;
        const m = ((x1 - x0) * (y1 - y0)) / L;
        const v = (s[3][y1 + x1] - s[3][y0 + x1] - s[3][y1 + x0] + s[3][y0 + x0]) / m;
        const ragam = (s[4][y1 + x1] - s[4][y0 + x1] - s[4][y1 + x0] + s[4][y0 + x0]) / m - v * v;
        if (ragam < terkecil) { terkecil = ragam; a = y1 + x1; b = y0 + x1; c = y1 + x0; d = y0 + x0; n = m; }
      }
      const i = (y * l + x) * 4;
      /* Serat kanvas: anyaman dua arah, tipis. */
      const serat = ((x % 3 === 0 ? 1 : 0) - (y % 3 === 0 ? 1 : 0)) * 3;
      for (let k = 0; k < 3; k++) {
        const rata = (s[k][a] - s[k][b] - s[k][c] + s[k][d]) / n;
        p[i + k] = p[i + k] * (1 - CAMPUR) + rata * CAMPUR + serat;
      }
    }
  }
}

/** Lukis `foto` ke `kanvas` berukuran l×t. Melempar galat bila kanvas tidak bisa dibaca. */
export function catMinyak(foto: HTMLImageElement, kanvas: HTMLCanvasElement, l: number, t: number): void {
  kanvas.width = l;
  kanvas.height = t;
  const c = kanvas.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('kanvas tidak tersedia');
  c.drawImage(foto, ...potong(foto.naturalWidth, foto.naturalHeight, l, t), 0, 0, l, t);
  const d = c.getImageData(0, 0, l, t);
  saring(d.data, l, t, Math.max(2, Math.round(l / 170)));
  c.putImageData(d, 0, 0);
}
