import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Herbarium. Tiap lembar punya dua keadaan dari satu pindaian: n-* = cahaya ruangan, c-* = diangkat
   ke jendela (diturunkan alat/cahaya.py), jadi keduanya selalu bertumpuk tepat. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/herbarium/${nama}.webp`, w, h });

export type KodeLembar = 'pakis' | 'kosmos' | 'biru' | 'ungu' | 'rangka' | 'kuning' | 'langit' | 'soka' | 'kacang';
/** Tinggi dibagi lebar tiap ubin. */
export const RASIO: Record<KodeLembar, number> = { pakis: 1035 / 670, kosmos: 1005 / 670, biru: 1065 / 700, ungu: 1015 / 680, rangka: 1045 / 700, kuning: 1015 / 670, langit: 1035 / 700, soka: 1005 / 700, kacang: 1015 / 700 };

export const LATAR = g('latar', 800, 1423);
export const LATAR_CAHAYA = g('latar-c', 740, 1316);
export const PAPAN = g('papan', 800, 1423);
export const MUR = g('mur', 300, 109);
export const RING = g('ring', 130, 133);
export const PENUTUP = g('penutup', 800, 1421);
export const KADO = { tutup: g('kado-tutup', 520, 274), buka: g('kado-buka', 520, 401) };
export const PITA = g('pita', 240, 69);
export const KLIP = g('klip', 40, 150);
export const PENITI = g('peniti', 20, 140);
export const JARUM = g('jarum', 222, 200);
export const RUMPUN = [g('rumpun-1', 409, 560), g('rumpun-2', 359, 560), g('rumpun-3', 406, 560), g('rumpun-4', 369, 560)];
export const KISAH = [1, 2, 4, 5, 3, 6].map((i) => ({ n: g(`kisah-${i}`, 520, 254), c: g(`kisah-${i}-c`, 520, 254) }));

export type NamaTangkai = 'delfin' | 'kosmos' | 'pansy' | 'pakis' | 'popi' | 'lavender' | 'gandum' | 'renda';
export const TANGKAI: Record<NamaTangkai, Gambar> = {
  delfin: g('t-delfin', 85, 520), kosmos: g('t-kosmos', 148, 520), pansy: g('t-pansy', 140, 520), pakis: g('t-pakis', 106, 520),
  popi: g('t-popi', 136, 520), lavender: g('t-lavender', 137, 520), gandum: g('t-gandum', 169, 520), renda: g('t-renda', 177, 520),
};
export type NamaKuntum = 'pansy' | 'kosmos' | 'delfin' | 'butter' | 'bugenvil' | 'popi' | 'nigella';
const k = (nama: NamaKuntum) => g(`b-${nama}`, 200, 200);
export const KUNTUM: Record<NamaKuntum, Gambar> = { pansy: k('pansy'), kosmos: k('kosmos'), delfin: k('delfin'), butter: k('butter'), bugenvil: k('bugenvil'), popi: k('popi'), nigella: k('nigella') };
export const DAUN = g('b-pakis', 105, 230);
export const KELOPAK = g('b-kelopak', 159, 230);
/** Sembilan bunga kecil 64 px berjajar, untuk huruf bunga: pansy, kosmos, delfin, butter, bugenvil, pakis, popi, nigella, kelopak. */
export const SERPIH = '/herbarium/serpih.webp';

export const BUNGA = Object.values(KUNTUM).map((x) => x.src);
export const SEMBUR = [KUNTUM.kosmos, KELOPAK, KUNTUM.delfin, DAUN, KUNTUM.pansy, KELOPAK, KUNTUM.butter, KUNTUM.bugenvil].map((x, i) => ({ src: x.src, u: [38, 20, 30, 34, 36, 18, 30, 34][i] }));
export const JATUH: Butir[] = [{ src: KELOPAK.src, ukuran: [6, 10], bobot: 4 }, { src: KUNTUM.delfin.src, ukuran: [9, 14], bobot: 2 }, { src: KUNTUM.butter.src, ukuran: [8, 12], bobot: 1 }];
export const G: GambarPanggung = { latar: LATAR, jatuh: JATUH };
