import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Menara Emas. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/menara-emas/${nama}.webp`, w, h });

export const LATAR = g('latar', 768, 1376);
export const LOBI = g('lobi', 800, 1421);
/** Pemandangan tiap lantai yang terlewati saat lift naik. */
export const SINGGAH = [g('lantai-1', 460, 821), g('lantai-2', 460, 821), g('lantai-3', 460, 821)];

/** Pintu lift: sepasang daun dalam satu gambar, celahnya tepat di tengah. `kilau` = topeng bagian logamnya. */
const pintu = (nama: string, h: number) => ({ ...g(`pintu-${nama}`, 640, h), kilau: `/menara-emas/kilau-${nama}.webp` });
export const PINTU = {
  undak: pintu('undak', 1141), merak: pintu('merak', 950), papirus: pintu('papirus', 1164), panah: pintu('panah', 1147), pancar: pintu('pancar', 1151), tangga: pintu('tangga', 1058),
  sisik: pintu('sisik', 1128), kota: pintu('kota', 1144), bangau: pintu('bangau', 1141), surat: pintu('surat', 1143), permata: pintu('permata', 1250),
};
export type NamaPintu = keyof typeof PINTU;

export const MAHKOTA = [g('mahkota-1', 760, 122), g('mahkota-2', 760, 115), g('mahkota-3', 760, 122)];
export const TUAS = g('tuas', 300, 250);
export const PELAT = g('pelat', 900, 534);
export const KOTAK = g('kotak', 360, 370);
export const PETI = { tutup: g('peti-tutup', 638, 449), buka: g('peti-buka', 594, 764) };
/** Lukisan intarsia kayu untuk kisah. */
export const KAYU = [g('kayu-kopi', 400, 559), g('kayu-rumah', 400, 558), g('kayu-kereta', 400, 557), g('kayu-perahu', 400, 558), g('kayu-hujan', 400, 559)];

export const BAKUNG = g('bakung', 178, 220);
export const LAYANG = g('layang', 83, 220);
export const WALET = g('walet', 195, 220);
export const BINTANG = g('bintang', 196, 220);
export const DAUN = g('daun', 56, 220);
export const HELAI = g('helai', 65, 220);
export const BUNGA = [BAKUNG, BINTANG, g('papirus', 157, 220), WALET, g('menara', 82, 220)];
export const SEMBUR = [HELAI, DAUN, BINTANG, HELAI, LAYANG, BAKUNG].map((x, i) => ({ src: x.src, u: [18, 20, 24, 16, 26, 28][i] }));

export const JATUH: Butir[] = [{ src: HELAI.src, ukuran: [5, 9], bobot: 4 }, { src: BINTANG.src, ukuran: [5, 9], bobot: 2 }, { src: DAUN.src, ukuran: [6, 10], bobot: 1 }];
export const G: GambarPanggung = { latar: LATAR, jatuh: JATUH };
