import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { GambarPanggung } from '../taman/panggung';

/* Gambar template Permadani Bunga. Semuanya ditenun ulang per benang oleh alat/gobelin.py: tiap sel satu benang
   pakan (6 x 3 px untuk kain, 4 x 2 px untuk boneka), jadi tepinya bergerigi seperti permadani sungguhan. */
const g = (nama: string, w: number, h: number): Gambar => ({ src: `/permadani-bunga/${nama}.webp`, w, h });

export type KodeKain = 'malam' | 'merah' | 'mustar' | 'lumut' | 'krem' | 'teal' | 'anggur';
export type Lis = 'merah' | 'malam' | 'lumut' | 'mustar';
export const UTAMA = g('utama', 696, 1365);
export const TEROPONG = g('teropong', 420, 49);
export const BALOK = g('balok', 1100, 90);
export const PENUTUP = g('penutup', 768, 1366);
export const RUMPUN = [g('rumpun-1', 645, 500), g('rumpun-2', 627, 500), g('rumpun-3', 653, 472), g('rumpun-4', 656, 480)];
export const TAS = { tutup: g('tas-tutup', 560, 458), buka: g('tas-buka', 640, 494) };
export const KISAH = [1, 2, 3, 4, 5, 6].map((i) => g(`kisah-${i}`, 560, 460));
export const BENANG = [1, 2, 3, 4, 5, 6].map((i) => g(`benang-${i}`, 84, 150));

/** Delapan belas tanaman tenun yang semuanya berbeda. */
export const TANAMAN = [
  g('b-aster', 161, 260), g('b-iris', 132, 260), g('b-anyelir', 135, 260), g('b-viola', 161, 260), g('b-stroberi', 150, 260), g('b-lonceng', 151, 260),
  g('b-popi', 141, 260), g('b-akelei', 141, 260), g('b-lili', 139, 260), g('b-delfi', 142, 260), g('b-foksglov', 116, 260), g('b-jagung', 168, 260),
  g('b-lembah', 165, 260), g('b-dafodil', 127, 260), g('b-widuri', 162, 260), g('b-mawar', 181, 260), g('b-anemon', 154, 260), g('b-tulip', 132, 260),
];

/** Dua pose berdampingan: tenang, lalu menyapa. `t` = tinggi tampil (px). */
export type KodeHewan = 'kelinci' | 'landak' | 'rusa' | 'rubah' | 'robin' | 'kuau';
export const HEWAN: Record<KodeHewan, { g: Gambar; nama: string; t: number }> = {
  kelinci: { g: g('h-kelinci', 416, 330), nama: 'kelinci tenun', t: 112 }, landak: { g: g('h-landak', 576, 210), nama: 'landak tenun', t: 74 },
  rusa: { g: g('h-rusa', 976, 420), nama: 'rusa tenun', t: 150 }, rubah: { g: g('h-rubah', 592, 320), nama: 'rubah tenun', t: 112 },
  robin: { g: g('h-robin', 584, 230), nama: 'burung kecil tenun', t: 78 }, kuau: { g: g('h-kuau', 720, 340), nama: 'burung kuau tenun', t: 120 },
};

const kelopak = [1, 2, 3].map((i) => g(`kelopak-${i}`, 48, 80));
export const BUNGA = TANAMAN.map((x) => x.src);
export const DAUN = kelopak[2];
export const KELOPAK = kelopak[0];
export const SEMBUR = [TANAMAN[0], kelopak[0], TANAMAN[6], kelopak[1], TANAMAN[11], kelopak[2], TANAMAN[15], kelopak[0]].map((x, i) => ({ src: x.src, u: i % 2 ? 17 : 44 }));
export const JATUH: Butir[] = kelopak.map((x, i) => ({ src: x.src, ukuran: [6, 10], bobot: 3 - i }));
export const G: GambarPanggung = { latar: UTAMA, jatuh: JATUH };
