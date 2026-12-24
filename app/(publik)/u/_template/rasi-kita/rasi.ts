import type { Titik } from './huruf';

/* Semua rasi: dua sosok di pembuka, satu gambar per momen kisah, dan jaring bintang acak bersudut. */

/** Bintang bersudut empat, atau delapan bila `delapan`. Jari-jari luar 1. */
export function bintang(delapan = false): string {
  const t: string[] = [];
  const n = delapan ? 16 : 8;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? (delapan ? 0.2 : 0.17) : delapan && i % 4 ? 0.52 : 1;
    t.push(`${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`);
  }
  return `M${t.join('L')}Z`;
}
export const EMPAT = bintang();
export const DELAPAN = bintang(true);

export type Sosok = { titik: Record<string, Titik>; /** Segitiga tubuh dan warnanya. */ bidang: [string, string][]; /** Bintang yang harus disentuh. */ utama: string[]; /** Garis antarbintang utama. */ garis: string[] };

/* Digambar di kotak 400 x 470. Kedua sosok mulai berjauhan 24 satuan lalu melangkah mendekat. */
export const WANITA: Sosok = {
  titik: { a: [84, 72], b: [114, 44], c: [138, 76], d: [122, 104], e: [96, 100], f: [82, 140], g: [128, 136], h: [150, 186], i: [199, 178], j: [92, 208], k: [130, 204], l: [54, 312], m: [18, 436], n: [96, 452], o: [172, 434], p: [152, 304], q: [44, 196], r: [10, 338] },
  bidang: [['abe', '#8fd3e0'], ['bcd', '#e0b48a'], ['bde', '#3a2c78'], ['edg', '#b79fe0'], ['egf', '#9d86d8'], ['fgk', '#d9cdf2'], ['fkj', '#8a74cc'], ['ghi', '#efe6fb'], ['gkh', '#a890e0'], ['jkp', '#b9a5e8'], ['jpl', '#7f69c4'], ['lpn', '#d3c6f0'], ['lnm', '#6a55b0'], ['pon', '#a48ede'], ['aeq', '#8fd3e0'], ['efq', '#5fa9c8'], ['fjq', '#4a8fb8'], ['qjl', '#3f7aa8'], ['qlr', '#6fc0d4'], ['rlm', '#37689a']],
  utama: ['b', 'g', 'i', 'j', 'm', 'o'], garis: ['bg', 'gi', 'gj', 'jm', 'jo', 'mo'],
};
export const PRIA: Sosok = {
  titik: { a: [288, 14], b: [318, 34], c: [262, 50], d: [276, 82], e: [308, 78], f: [262, 114], g: [340, 116], h: [250, 180], i: [201, 178], k: [268, 228], l: [332, 226], m: [350, 290], n: [258, 286], o: [262, 366], p: [250, 452], q: [300, 294], r: [348, 452], s: [334, 364], t: [298, 452], u: [288, 150] },
  bidang: [['acd', '#d9a878'], ['ade', '#c98f62'], ['aeb', '#3a2c78'], ['def', '#e6ebfa'], ['efu', '#cfd8f4'], ['egu', '#4a3a92'], ['fuk', '#5a46a8'], ['ugl', '#3b2d80'], ['ukl', '#7a62c8'], ['fhi', '#6d58bc'], ['fkh', '#40318a'], ['kln', '#4b3a9a'], ['lmn', '#33266e'], ['nqo', '#2f4c9c'], ['oqt', '#4468bc'], ['otp', '#283f86'], ['qms', '#3a5cb0'], ['qst', '#5a84d2'], ['srt', '#2c468f']],
  utama: ['a', 'f', 'i', 'l', 'p', 'r'], garis: ['af', 'fi', 'fl', 'al', 'lp', 'lr'],
};

export type Gambar = { titik: Titik[]; garis: [number, number][] };
/* Satu gambar bersudut per momen kisah, kotak 100 x 100, berulang bila momennya lebih banyak. */
export const KISAH: Gambar[] = [
  /* burung */ { titik: [[4, 40], [30, 46], [46, 12], [58, 50], [94, 24], [74, 62], [88, 84], [54, 74], [24, 66]], garis: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [3, 7], [3, 5], [1, 3]] },
  /* permata */ { titik: [[22, 18], [50, 12], [78, 18], [96, 42], [50, 94], [4, 42], [36, 42], [64, 42]], garis: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [5, 6], [6, 7], [7, 3], [0, 6], [6, 1], [1, 7], [7, 2], [6, 4], [7, 4]] },
  /* perahu */ { titik: [[6, 66], [94, 62], [76, 88], [24, 90], [50, 64], [50, 6], [84, 52], [20, 54], [50, 32]], garis: [[0, 4], [4, 1], [1, 2], [2, 3], [3, 0], [4, 8], [8, 5], [5, 6], [6, 4], [8, 7], [7, 4]] },
  /* rumah */ { titik: [[4, 48], [50, 8], [96, 48], [82, 48], [82, 92], [18, 92], [18, 48], [40, 92], [40, 64], [60, 64], [60, 92]], garis: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 10], [10, 9], [9, 8], [8, 7], [7, 5], [5, 6], [6, 0], [6, 3], [6, 1], [1, 3]] },
  /* bunga */ { titik: [[50, 96], [50, 58], [20, 40], [26, 8], [50, 26], [74, 8], [80, 40], [22, 74], [78, 78]], garis: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [4, 1], [0, 7], [7, 1], [0, 8], [8, 1]] },
  /* gunung */ { titik: [[2, 90], [34, 26], [50, 54], [68, 10], [98, 90], [44, 90], [60, 66], [26, 60]], garis: [[0, 7], [7, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [2, 5], [3, 6], [6, 5], [7, 5]] },
];

export function acak(benih: number) {
  let a = (benih * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Jaring bintang di sekeliling bingkai: titik luar dan dalam yang disambung bersilang. Kotak 100 x `tinggi`. */
export function jaring(benih: number, tinggi: number, n = 18): Gambar {
  const r = acak(benih);
  const titik: Titik[] = [];
  const garis: [number, number][] = [];
  const kel = 2 * (100 + tinggi);
  /* Jalan mengelilingi kotak; titik ganjil terlempar ke luar, genap menempel di tepi. */
  for (let i = 0; i < n; i++) {
    let s = ((i + (r() - 0.5) * 0.5) / n) * kel;
    const luar = i % 2 ? 7 + r() * 13 : -3 - r() * 3;
    if (s < 0) s += kel;
    const [x, y, a, b] = s < 100 ? [s, 0, 0, -1] : s < 100 + tinggi ? [100, s - 100, 1, 0] : s < 200 + tinggi ? [200 + tinggi - s, tinggi, 0, 1] : [0, kel - s, -1, 0];
    titik.push([x + a * luar, y + b * luar]);
    garis.push([i, (i + 1) % n]);
    if (i % 2 === 0) garis.push([i, (i + 2) % n]);
  }
  return { titik, garis };
}

/** Segitiga yang ketiga sisinya tersambung, untuk diisi warna prisma. */
export function segitiga(garis: [number, number][]): [number, number, number][] {
  const ada = new Set(garis.map(([a, b]) => (a < b ? `${a},${b}` : `${b},${a}`)));
  const maks = Math.max(-1, ...garis.flat());
  const isi: [number, number, number][] = [];
  for (let a = 0; a <= maks; a++) for (let b = a + 1; b <= maks; b++) if (ada.has(`${a},${b}`)) for (let c = b + 1; c <= maks; c++) if (ada.has(`${a},${c}`) && ada.has(`${b},${c}`)) isi.push([a, b, c]);
  return isi;
}
