/* Blok perca bergaya papan lumbung: petak berisi segitiga siku-siku, dicerminkan delapan arah. Semua
   ornamen Kebun Senja (pintu, bingkai, selimut kisah, pembatas) dihitung dari sini, bukan gambar. */

export const WARNA = ['#f6e7c6', '#9c3323', '#e0a032', '#2f4468', '#7f9470', '#5b3420'];
/** Segitiga atau petak: titik poligon, nomor warna, dan jarak dari pusat (0-1) untuk urutan geraknya. */
export type Keping = { p: string; w: number; j: number };
/** `naik`: garis miring dari kiri bawah ke kanan atas, `a` di kiri atas. Bila turun, `a` di kanan atas. */
type Petak = { polos: boolean; naik: boolean; a: number; b: number };

const acak = (benih: number) => { let s = benih * 7919 + 13; return () => { s = (s * 48271) % 2147483647; return s / 2147483647; }; };

/** Seperempat blok `n` x `n`, simetris terhadap diagonalnya. Pusat blok ada di pojok kanan bawah. */
function perempat(benih: number, n: number, warna: number[]): Petak[][] {
  const r = acak(benih);
  for (let i = 0; i < 5; i++) r();
  const pilih = () => warna[Math.floor(r() * warna.length)];
  const cincin = Array.from({ length: n }, (_, i) => (i === 0 ? warna[0] : pilih()));
  const q: Petak[][] = Array.from({ length: n }, () => Array<Petak>(n));
  for (let y = 0; y < n; y++) for (let x = y; x < n; x++) {
    const a = r() < 0.7 ? cincin[y] : pilih();
    let b = pilih();
    if (b === a) b = a === warna[0] ? warna[1] : warna[0];
    const t = r();
    const naik = x === y || t < 0.42;
    q[y][x] = { polos: x === y ? t > 0.75 : t > 0.84, naik, a, b };
    if (x !== y) q[x][y] = naik ? { ...q[y][x] } : { ...q[y][x], a: b, b: a };
  }
  return q;
}

/** Blok utuh berukuran `sisi` satuan dengan 2n x 2n petak. */
export function blok(benih: number, sisi = 80, n = 4, warna = [0, 1, 2, 3, 4]): Keping[] {
  const q = perempat(benih, n, warna);
  const u = sisi / (2 * n);
  const isi: Keping[] = [];
  const t = (x: number, y: number) => `${+(x * u).toFixed(2)},${+(y * u).toFixed(2)}`;
  for (let y = 0; y < 2 * n; y++) for (let x = 0; x < 2 * n; x++) {
    const [kx, ky] = [x >= n, y >= n];
    const c = q[ky ? 2 * n - 1 - y : y][kx ? 2 * n - 1 - x : x];
    const j = +(Math.hypot(x + 0.5 - n, y + 0.5 - n) / (n * 1.42)).toFixed(2);
    const [ka, na, nb, kb] = [t(x, y), t(x + 1, y), t(x + 1, y + 1), t(x, y + 1)];
    if (c.polos) { isi.push({ p: `${ka} ${na} ${nb} ${kb}`, w: c.a, j }); continue; }
    /* Tiap pencerminan membalik arah garis miring; pencerminan tegak juga menukar kedua warnanya. */
    const [atas, bawah] = ky ? [c.b, c.a] : [c.a, c.b];
    if (c.naik === (kx === ky)) isi.push({ p: `${ka} ${na} ${kb}`, w: atas, j }, { p: `${na} ${nb} ${kb}`, w: bawah, j });
    else isi.push({ p: `${ka} ${na} ${nb}`, w: atas, j }, { p: `${ka} ${nb} ${kb}`, w: bawah, j });
  }
  return isi;
}
