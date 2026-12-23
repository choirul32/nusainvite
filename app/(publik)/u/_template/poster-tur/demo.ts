import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { propsDemoBoarding } from '../boarding-pass/demo.ts';

/* Data demo publik (/demo/poster-tur): sama dengan demo lain, dengan foto dan ucapan milik template ini. */
const FOTO: Record<string, string> = { sampul: 'hero', m1: 'wanita', m2: 'pria' };
const UCAPAN = [
  ['Alya & Reza', 'Selamat menempuh hidup baru! Semoga selalu kompak seperti duet favorit kalian.'],
  ['Bima', 'Sampai ketemu di hari H. Lancar terus!'],
  ['Tante Ratna', 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Tante ikut bahagia dari Malang.'],
  ['Kartika', 'Akhirnya! Ikut senang sekali.'],
  ['Teman kantor lantai 3', 'Bahagia selalu, jangan lupa bagi-bagi kue di kantor.'],
];

export function propsDemoPoster(): UndanganProps {
  const p = propsDemoBoarding();
  return {
    ...p,
    acara: { ...p.acara, galeriKeterangan: ['Tertawa di teras rumah', 'Konser pertama berdua', 'Janji', 'Menuju hari H'] },
    ucapan: UCAPAN.map(([nama, pesan], i) => ({ ...p.ucapan[0], id: `demo-${i}`, nama, pesan })),
    tautan: { ...p.tautan, foto: (slot, n) => `/poster-tur/foto/${n == null ? FOTO[slot] ?? slot : `galeri-${n + 1}`}.webp` },
  };
}
