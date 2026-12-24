import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Pasar Malam Bunga. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/pasar-malam/${nama}.webp`, w, h });

export const GERBANG = g('gerbang', 601, 1200);
export const GARDU = g('gardu', 288, 1000);
export const TUAS = g('tuas', 188, 174);
export const RODA = g('roda', 900, 911);
export const KAKI = g('kaki', 291, 640);
export const KABIN = g('kabin', 325, 640);
export const ATAP = g('atap', 700, 425);
export const ALAS = g('alas', 688, 248);
export const KUDA = [g('kuda-1', 381, 330), g('kuda-2', 393, 330), g('kuda-3', 404, 330)];
export const LOKET = g('loket', 579, 800);
export const LOKO = g('loko', 560, 337);
export const GERBONG = g('gerbong', 542, 380);
export const BOTOL = [g('botol-1', 149, 640), g('botol-2', 133, 640), g('botol-3', 138, 640)];
export const BONEKA = [
  { nama: 'Beruang', g: g('beruang', 288, 354) }, { nama: 'Kelinci', g: g('kelinci', 237, 380) },
  { nama: 'Gajah', g: g('gajah', 334, 345) }, { nama: 'Anak macan', g: g('macan', 267, 342) },
];
export const BEBEK = [g('bebek-1', 320, 286), g('bebek-2', 320, 297), g('bebek-3', 320, 287)];
export const MESIN = g('mesin', 557, 1100);
export const CAPIT = [g('capit-buka', 160, 299), g('capit-tutup', 120, 295)];
export const PROYEKTOR = g('proyektor', 154, 340);
export const BALON = g('balon', 168, 168);
export const TENDA = [g('tenda-1', 304, 640), g('tenda-2', 323, 640)];
/** 0-2 berjalan ke kiri, 3-5 ke kanan. */
export const ORANG = [g('orang-1', 131, 330), g('orang-2', 148, 330), g('orang-3', 282, 330), g('orang-4', 237, 330), g('orang-5', 172, 330), g('orang-6', 263, 330)];
export const NGENGAT = g('ngengat', 190, 188);
/** Dua pose berdampingan dalam satu lembar. */
export const TOKOH = {
  gulali: g('gulali', 386, 620), pesulap: g('pesulap', 398, 620), trompet: g('trompet', 535, 560),
  anak: g('anak', 426, 620), kucing: g('kucing', 576, 300), burung: g('burung', 1048, 296),
};

export const DAHLIA = g('dahlia', 220, 220);
export const KRISAN = g('krisan', 220, 205);
export const MAWAR = g('mawar', 220, 209);
export const SERUNI = g('seruni', 220, 220);
export const POMPON = g('pompon', 220, 219);
export const KOSMOS = g('kosmos', 220, 222);
export const KELOPAK = g('kelopak', 131, 240);
export const DAUN = g('daun', 138, 240);
export const BUNGA = [DAHLIA, KRISAN, MAWAR, SERUNI, POMPON, KOSMOS];
export const NAMA_BUNGA = ['Dahlia merah', 'Krisan kuning', 'Mawar merah muda', 'Seruni putih', 'Dahlia pompon', 'Kosmos ungu'];

export const JATUH: Butir[] = [{ src: KELOPAK.src, ukuran: [6, 11], bobot: 6 }, { src: SERUNI.src, ukuran: [13, 19], bobot: 2 }, { src: MAWAR.src, ukuran: [15, 22], bobot: 1 }];
export const HAMPAR = '/pasar-malam/hampar.webp';
export const G: GambarPanggung = { latar: g('latar', 768, 1376), kiri: g('kiri', 634, 860), kanan: g('kanan', 570, 860), atas: g('atas', 1200, 435), hampar: HAMPAR, jatuh: JATUH };
