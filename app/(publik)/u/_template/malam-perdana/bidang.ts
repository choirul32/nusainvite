/* Komposisi abstrak bersudut (berkas patah, panah, pecahan, undakan, sabetan) dari satu nomor benih.
   Dipakai di trailer, poster, papan cerita, dan latar bagian. Tanpa foto pun halamannya tetap penuh gambar. */

export const WARNA = ['#4a0b18', '#7d1424', '#a8261f', '#ee7424', '#f5ad48', '#f8e7c6', '#1c2f5e', '#0d1531'];
export type Kepingan = { p: string; w: number; /** Garis saja, tebalnya. */ g?: number };
type Titik = [number, number];
export const RAGAM = ['berkas', 'panah', 'pecahan', 'undakan', 'sabetan'] as const;
export type Ragam = (typeof RAGAM)[number];

function acak(benih: number) {
  let a = (benih * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const tulis = (t: Titik[]) => t.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const antara = (a: Titik, b: Titik, t: number): Titik => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Berkas lampu sorot yang patah di beberapa jarak. */
function berkas(r: () => number): Kepingan[] {
  const [x, y] = [34 + r() * 52, 128 + r() * 26];
  const n = 13;
  const isi: Kepingan[] = [];
  const urut = [3, 6, 5, 1, 4, 7, 2, 5, 6, 3, 0, 4, 7];
  const mulai = Math.floor(r() * n);
  for (const [r0, r1, geser] of [[0, 380, 0.5], [0, 92 + r() * 24, 0.24], [0, 44 + r() * 22, 0]]) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI + ((i + geser) / n) * Math.PI;
      const b = a + Math.PI / n;
      /* Panjang tiap berkas tidak sama, supaya ujungnya tidak membentuk busur. */
      const ujung = r1 * (0.72 + r() * 0.62);
      const t = (s: number, k: number): Titik => [x + Math.cos(s) * k, y + Math.sin(s) * k];
      isi.push({ p: tulis([t(a, r0), t(a, ujung), t(b, ujung), t(b, r0)]), w: urut[(i + mulai) % n] });
    }
  }
  isi.push({ p: tulis([[-20, y + 40], [-20, y - 1], [x, y - 1], [140, y - 1], [140, y + 40]]), w: 0 });
  for (let i = 0; i < 5; i++) isi.push({ p: tulis([[-10, y + 5 + i * 6], [x, y + 1 + i * 6], [130, y + 5 + i * 6]]), w: i % 2 ? 3 : 4, g: 1 });
  return isi;
}

/** Panah bertumpuk menuju satu sumbu, dengan pilar bergaris di kedua sisi. */
function panah(r: () => number): Kepingan[] {
  const isi: Kepingan[] = [{ p: '0,0 120,0 120,160 0,160', w: 7 }];
  const arah = r() < 0.5 ? 1 : -1;
  const urut = [[1, 3, 5, 6, 2, 4], [6, 5, 3, 0, 4, 2], [2, 4, 7, 5, 3, 1]][Math.floor(r() * 3)];
  const tinggi = 17 + r() * 5;
  for (let i = -3; i < 12; i++) {
    const y = i * tinggi;
    const d = 34 * arah;
    isi.push({ p: tulis([[0, y], [60, y + d], [120, y], [120, y + tinggi], [60, y + d + tinggi], [0, y + tinggi]]), w: urut[(i + 6) % 6] });
    isi.push({ p: tulis([[0, y + tinggi * 0.5], [60, y + d + tinggi * 0.5], [120, y + tinggi * 0.5]]), w: urut[(i + 8) % 6], g: 1.1 });
  }
  for (const s of [0, 1]) for (let i = 0; i < 4; i++) {
    const [a, h] = [i * 5, 46 + i * 24];
    const x = (v: number) => (s ? 120 - v : v);
    isi.push({ p: tulis([[x(a), h], [x(a + 5), h + 6], [x(a + 5), 160], [x(a), 160]]), w: [7, 3, 0, 4][i] });
  }
  return isi;
}

/** Segitiga yang terus dibelah dua di sisi terpanjangnya. */
function pecahan(r: () => number): Kepingan[] {
  const isi: Kepingan[] = [];
  const belah = (a: Titik, b: Titik, c: Titik, dalam: number, w: number) => {
    const sisi: [Titik, Titik, Titik][] = [[a, b, c], [b, c, a], [c, a, b]];
    const j = (p: Titik, q: Titik) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    sisi.sort((p, q) => j(q[0], q[1]) - j(p[0], p[1]));
    const [p, q, s] = sisi[0];
    if (dalam === 0 || (dalam < 3 && r() < 0.18)) {
      isi.push({ p: tulis([a, b, c]), w });
      const corak = r();
      if (corak < 0.34) for (let i = 1; i < 5; i++) isi.push({ p: tulis([antara(s, p, i / 5), antara(s, q, i / 5)]), w: w > 2 && w < 6 ? 1 : 4, g: 0.8 });
      else if (corak < 0.5) { const m: Titik = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; isi.push({ p: tulis([antara(m, a, 0.5), antara(m, b, 0.5), antara(m, c, 0.5)]), w: w === 5 ? 2 : 5 }); }
      return;
    }
    const m = antara(p, q, 0.4 + r() * 0.2);
    belah(p, m, s, dalam - 1, Math.floor(r() * 8)); belah(m, q, s, dalam - 1, Math.floor(r() * 8));
  };
  const t: Titik = [30 + r() * 60, 40 + r() * 70];
  const s: Titik[] = [[0, 0], [120, 0], [120, 160], [0, 160]];
  s.forEach((p, i) => belah(p, s[(i + 1) % 4], t, 4, i));
  return isi;
}

/** Gedung berundak yang tumpang tindih, tiap undakannya bergaris tepi. */
function undakan(r: () => number): Kepingan[] {
  const isi: Kepingan[] = [{ p: '0,0 120,0 120,160 0,160', w: 6 }];
  const m = 20 + r() * 80;
  for (let i = 0; i < 7; i++) isi.push({ p: tulis([[m, 118], [i * 24 - 24, -10], [i * 24 - 12, -10]]), w: [3, 4, 2, 5][i % 4] });
  const letak = [18, 100, 60, 38, 84].map((x) => x + (r() - 0.5) * 14);
  letak.forEach((x, k) => {
    const tinggi = 84 + r() * 62 - k * 11;
    const dasar = 21 - k * 1.6;
    const urut = [[7, 3, 1, 4], [0, 4, 6, 5], [1, 5, 7, 3], [7, 4, 2, 5], [6, 3, 0, 4]][k];
    for (let j = 0; j < 4; j++) {
      const [l, t] = [dasar * (1 - j * 0.24), tinggi * (1 - j * 0.13)];
      const y = 160 - t;
      const s = l / 3.4;
      isi.push({ p: tulis([[x - l, 162], [x - l, y + s * 6], [x - l + s, y + s * 6], [x - l + s, y + s * 2.4], [x - l + s * 2, y + s * 2.4], [x - l + s * 2, y], [x + l - s * 2, y], [x + l - s * 2, y + s * 2.4], [x + l - s, y + s * 2.4], [x + l - s, y + s * 6], [x + l, y + s * 6], [x + l, 162]]), w: urut[j] });
    }
    for (let j = 0; j < 5; j++) isi.push({ p: tulis([[x - 4, 156 - j * 8], [x, 151 - j * 8], [x + 4, 156 - j * 8]]), w: urut[0], g: 1.6 });
  });
  return isi;
}

/** Sabetan miring bergerigi yang saling memotong. */
function sabetan(r: () => number): Kepingan[] {
  const isi: Kepingan[] = [{ p: '0,0 120,0 120,160 0,160', w: 0 }];
  const urut = [3, 7, 4, 1, 5, 6, 2, 3, 6, 5];
  const miring = (0.5 + r() * 0.5) * (r() < 0.5 ? 1 : -1);
  let y = -60;
  for (let i = 0; i < 10; i++) {
    const t = 12 + r() * 22;
    const gigi: Titik[] = [];
    const n = 5;
    for (let k = 0; k <= n; k++) { const x = (k / n) * 120; const b = y + x * miring; gigi.push([x, b], [x + 120 / n / 2, b + (i % 2 ? 9 : 0)]); }
    isi.push({ p: tulis([...gigi, [134, y + 134 * miring + t + 26], [-10, y - 10 * miring + t + 26]]), w: urut[i] });
    if (i % 3 === 0) for (let k = 0; k < 3; k++) isi.push({ p: tulis([[0, y + 6 + k * 3.4], [120, y + 6 + k * 3.4 + 120 * miring]]), w: urut[(i + 4) % 10], g: 0.9 });
    y += t;
  }
  return isi;
}

const GAMBAR: Record<Ragam, (r: () => number) => Kepingan[]> = { berkas, panah, pecahan, undakan, sabetan };
/** Kotak gambarnya 120 x 160. */
export const bidang = (ragam: Ragam, benih: number): Kepingan[] => GAMBAR[ragam](acak(benih + 11));
