import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Lukisan Lama. p-* = bunga yang dilepas dari lukisannya, l-* = latar lukisan itu tanpa bunga
   (alat/proses_ll.py), jadi bunganya bisa bergerak keluar dari bingkai. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/lukisan-lama/${nama}.webp`, w, h });

export type KodeLukisan = 'hijau' | 'anggur' | 'biru' | 'umber' | 'terung' | 'lumut' | 'teal' | 'oker';
export const BUNGA_LUKISAN: Record<KodeLukisan, Gambar> = {
  hijau: g('p-hijau', 760, 716), anggur: g('p-anggur', 760, 789), biru: g('p-biru', 760, 947), umber: g('p-umber', 760, 817),
  terung: g('p-terung', 760, 748), lumut: g('p-lumut', 760, 932), teal: g('p-teal', 760, 856), oker: g('p-oker', 760, 770),
};
export const LATAR = g('latar', 800, 1423);
export const BINGKAI = g('bingkai', 760, 950);
export const RUMPUN = [g('rumpun-1', 408, 452), g('rumpun-2', 410, 454), g('rumpun-3', 411, 453), g('rumpun-4', 396, 425)];
export const MEKAR = { peoni: [1, 2, 3].map((i) => g(`m-peoni-${i}`, 256, 382)), tulip: [1, 2, 3].map((i) => g(`m-tulip-${i}`, 269, 426)) };
export type NamaMekar = keyof typeof MEKAR;
export const KUPU = { jingga: g('kupu-jingga', 170, 104), biru: g('kupu-biru', 170, 123), putih: g('kupu-putih', 170, 115), capung: g('capung', 170, 124) };
export type NamaKupu = keyof typeof KUPU;
export const KEPIK = g('kepik', 70, 79);
export const KAPAS = g('kapas', 297, 300);
export const KAIN = g('kain', 378, 365);
export const PELAT = g('pelat', 443, 252);
export const KISAH = [1, 4, 5, 2, 3, 6].map((i) => g(`kisah-${i}`, 358, 337));
export const KARYA = [{ nama: 'Burung di ranting persik', g: g('karya-1', 720, 894) }, { nama: 'Keranjang bunga', g: g('karya-2', 720, 894) }];
export const KADO = { tutup: g('kado-tutup', 560, 317), buka: g('kado-buka', 560, 488) };
export const PENUTUP = g('penutup', 768, 1376);
export const KELOPAK_DOA = ['k-merah', 'k-krem', 'k-lila', 'k-aprikot'].map((n) => g(n, 176, 178));

const b = (nama: string, w = 220) => g(`b-${nama}`, w, w);
export const PEONI = b('peoni');
export const TULIP = b('tulip');
export const ANEMON = b('anemon');
export const MAWAR = b('mawar');
export const IRIS = b('iris');
export const BAKUNG = b('bakung');
export const KELOPAK = b('kelopak', 178);
export const DAUN = b('daun');
export const MELATI = b('melati', 142);
export const BUNGA = [PEONI, TULIP, ANEMON, MAWAR, IRIS, BAKUNG].map((x) => x.src);
export const SEMBUR = [PEONI, KELOPAK, MELATI, ANEMON, KELOPAK, MAWAR, DAUN, IRIS, KELOPAK].map((x, i) => ({ src: x.src, u: [40, 24, 20, 34, 18, 36, 26, 36, 22][i] }));
export const JATUH: Butir[] = [{ src: KELOPAK.src, ukuran: [7, 12], bobot: 5 }, { src: MELATI.src, ukuran: [7, 11], bobot: 2 }];
export const G: GambarPanggung = { latar: LATAR, jatuh: JATUH };

/** Rangkaian di tengah lukisan pembuka. Letak awal (dx, dy dari titik tengah layar, tinggi, putaran) dalam svh dan derajat;
    pintu.tsx menggambarnya di kanvas dan sampul.css memulai geraknya dari letak yang sama. */
export type Tangkai = { i: number; x0: number; y0: number; t0: number; r0: number };
export const RANGKAI: Tangkai[] = [
  { i: 0, x0: -9.5, y0: -3.5, t0: 25, r0: 186 }, { i: 1, x0: 9.5, y0: -2.5, t0: 25, r0: 172 },
  { i: 2, x0: 7.6, y0: -15.5, t0: 24, r0: -16 }, { i: 3, x0: -7.4, y0: -17, t0: 24, r0: 14 },
];
