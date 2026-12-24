/* Yang berbeda antara Lampung Pepadun dan Lampung Saibatin. Komponen lain di folder ini tidak boleh
   menulis nama adat, jumlah lekuk siger, atau warna secara langsung. */

type Gambar = { src: string; w: number; h: number };

export type Adat = {
  kode: string;
  nama: string;
  /** Kelas palet di dasar.css. */
  palet: string;
  siger: Gambar;
  /** Dua pose penari; bergantian mengikuti tabuhan. */
  penari: [Gambar, Gambar];
  payung: [Gambar, Gambar];
};

export const PEPADUN: Adat = {
  kode: 'lampung-pepadun',
  nama: 'Lampung Pepadun',
  palet: 'lp-pepadun',
  siger: { src: '/lampung/pepadun/siger.webp', w: 900, h: 466 },
  penari: [
    { src: '/lampung/pepadun/penari-1.webp', w: 480, h: 715 },
    { src: '/lampung/pepadun/penari-2.webp', w: 460, h: 711 },
  ],
  payung: [
    { src: '/lampung/pepadun/payung-putih.webp', w: 480, h: 743 },
    { src: '/lampung/pepadun/payung-kuning.webp', w: 480, h: 753 },
  ],
};
