import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { tulisLukisan, type Goresan } from '../../../../../lib/lukisan.ts';
import { propsDemoBoarding } from '../boarding-pass/demo.ts';

/* Data demo publik (/demo/galeri-seni): potret studio dari Poster Tur, foto museum dari Tiket Konser,
   dan dua contoh lukisan tamu. */
const FOTO: Record<string, string> = { sampul: 'poster-tur/foto/hero', m1: 'poster-tur/foto/wanita', m2: 'poster-tur/foto/pria' };
const GALERI = ['tiket-konser/foto/galeri-1', 'poster-tur/foto/galeri-4', 'poster-tur/foto/galeri-3', 'poster-tur/foto/galeri-1'];

function lengkung(warna: Goresan['warna'], n: number, f: (t: number) => [number, number]): Goresan {
  return { warna, titik: Array.from({ length: n + 1 }, (_, i) => f((i / n) * Math.PI * 2)) };
}
const HATI = tulisLukisan([
  ...[1, 0.72, 0.42].map((s) => lengkung('b', 30, (t) => [200 + s * 105 * Math.sin(t) ** 3, 140 - s * 6.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))])),
  { warna: 'c', titik: [[40, 215], [120, 190], [200, 150], [290, 95], [362, 60]] },
  { warna: 'c', titik: [[330, 52], [364, 58], [350, 90]] },
]);
const BUNGA = tulisLukisan([
  { warna: 'd', titik: [[204, 160], [196, 205], [206, 245], [200, 288]] },
  { warna: 'd', titik: [[203, 240], [240, 205], [278, 206], [250, 236], [205, 246]] },
  lengkung('f', 70, (t) => [200 + (44 + 34 * Math.cos(5 * t)) * Math.cos(t), 100 + (44 + 34 * Math.cos(5 * t)) * Math.sin(t)]),
  lengkung('c', 14, (t) => [200 + 14 * Math.cos(t), 100 + 14 * Math.sin(t)]),
]);
const UCAPAN: [string, string, string | null][] = [
  ['Alya & Reza', 'Selamat menempuh hidup baru! Semoga rumah kalian selalu hangat.', HATI],
  ['Bima', 'Sampai ketemu di hari H. Lancar terus!', null],
  ['Tante Ratna', 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Tante ikut bahagia dari Malang.', null],
  ['Kartika', 'Bunga pertama untuk rumah kalian.', BUNGA],
  ['Teman kantor lantai 3', 'Bahagia selalu, jangan lupa bagi-bagi kue di kantor.', null],
];

export function propsDemoGaleri(): UndanganProps {
  const p = propsDemoBoarding();
  return {
    ...p,
    acara: { ...p.acara, galeriKeterangan: ['Museum pertama kita', 'Hari pemotretan', 'Janji', 'Tertawa di teras rumah'] },
    ucapan: UCAPAN.map(([nama, pesan, lukisan], i) => ({ ...p.ucapan[0], id: `demo-${i}`, nama, pesan, lukisan })),
    tautan: { ...p.tautan, foto: (slot, n) => `/${n == null ? FOTO[slot] ?? `poster-tur/foto/${slot}` : GALERI[n]}.webp` },
  };
}
