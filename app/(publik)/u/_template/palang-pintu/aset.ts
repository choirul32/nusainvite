import type { Gambar, Helai } from '../adat/rumpun';

/* Gambar template Palang Pintu bergaya litografi label petasan dan korek api, serta pantunnya. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/palang-pintu/${nama}.webp`, w, h });

export const ONDEL = [g('ondel-wanita', 376, 900), g('ondel-pria', 377, 900)] as const;
export const JAGA = g('jawara-jaga', 301, 820);
export const SILAKAN = g('jawara-silakan', 471, 800);
export const PINTU = g('pintu', 400, 889);
export const RUMAH = g('rumah', 900, 515);
export const ROTI = g('roti-buaya', 1000, 199);
export const SEMAK = g('semak', 600, 601);
export const MANGGAR = g('manggar', 76, 420);
export const ROSET = g('roset', 200, 201);
export const ROSET_TOSKA = g('roset-toska', 200, 201);
export const BUGENVIL = g('bugenvil', 200, 198);
export const SEPATU = g('sepatu', 200, 202);
export const ALAMANDA = g('alamanda', 200, 197);
const MELATI = g('melati', 200, 199);
const DAUN = g('daun', 200, 224);

/** Urutan arak-arakan; semuanya berjalan ke kanan. */
export const ARAK = [g('arak-rebana', 208, 430), g('arak-tanjidor', 144, 430), g('arak-manggar', 192, 430), g('arak-roti', 300, 397), g('arak-sirih', 207, 403), g('arak-renceng', 231, 391)];

/* Serpihan kertas petasan: kotak kecil satu tinta, dibuat langsung supaya tanpa berkas. */
const serpih = (warna: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="24" height="16"><path d="M1 3l21-2 1 12-20 2z" fill="${warna}"/></svg>`)}`;
export const SERPIH = [['#d62b1f', 6], ['#f7b21a', 2], ['#e0347d', 2], ['#157a43', 1], ['#fbefd5', 1]].map(([w, b]) => ({ src: serpih(String(w)), ukuran: [6, 12] as [number, number], bobot: Number(b) }));
export const KEMBANG = [
  { src: BUGENVIL.src, ukuran: [15, 24] as [number, number], bobot: 3 }, { src: MELATI.src, ukuran: [13, 20] as [number, number], bobot: 2 }, { src: ALAMANDA.src, ukuran: [13, 20] as [number, number], bobot: 1 },
];

const P = '50% 55%';
export const DEPAN: Helai[] = [
  { g: DAUN, x: 7, y: 100, t: 25, r: -22 }, { g: DAUN, x: 93, y: 100, t: 25, r: 22, cermin: true }, { g: DAUN, x: 30, y: 101, t: 20, r: -8 }, { g: DAUN, x: 70, y: 101, t: 20, r: 10, cermin: true }, { g: DAUN, x: 50, y: 101, t: 17 },
  { g: BUGENVIL, x: 14, y: 105, t: 22, ayun: 3, poros: P }, { g: SEPATU, x: 38, y: 106, t: 20, ayun: 3, poros: P }, { g: ALAMANDA, x: 26, y: 107, t: 15, ayun: 4, poros: P }, { g: MELATI, x: 50, y: 107, t: 13, ayun: 5, poros: P },
  { g: BUGENVIL, x: 63, y: 106, t: 21, ayun: 3, poros: P }, { g: ALAMANDA, x: 76, y: 107, t: 16, ayun: 4, poros: P }, { g: SEPATU, x: 88, y: 105, t: 22, ayun: 3, poros: P }, { g: MELATI, x: 2, y: 107, t: 13, ayun: 5, poros: P }, { g: MELATI, x: 99, y: 107, t: 12, ayun: 5, poros: P },
];

/* Pantun gubahan sendiri. Baris ketiga dan keempat adalah isinya. */
export const PANTUN_JAWARA = ['Ke Tanah Abang beli selendang,', 'pulangnya mampir ke Kampung Melayu.', 'Siapa gerangan yang datang bertandang?', 'Jawab pantunnya, baru boleh lalu.'];
export const JAWABAN = [
  { sampiran: 'Ikan gabus digoreng kering,', isi: 'datang ke sini, doa mengiring.' },
  { sampiran: 'Kue cucur di atas nampan,', isi: 'datang ke sini, bawa senyuman.' },
];
export const PANTUN_PENUTUP = ['Kembang kelapa warna-warni,', 'diarak ramai ke kampung seberang.', 'Terima kasih sudah singgah di sini,', 'kami tunggu di hari yang riang.'];
