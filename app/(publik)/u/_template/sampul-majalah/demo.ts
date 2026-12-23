import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { propsDemoBoarding } from '../boarding-pass/demo.ts';

/* Data demo publik (/demo/sampul-majalah): potret studio dari Poster Tur beserta potongan tanpa latarnya. */
const FOTO: Record<string, string> = {
  sampul: 'poster-tur/foto/hero', m1: 'poster-tur/foto/wanita', m2: 'poster-tur/foto/pria',
  p1: 'sampul-majalah/foto/wanita-potong', p2: 'sampul-majalah/foto/pria-potong',
};
const GALERI = ['poster-tur/foto/galeri-1', 'poster-tur/foto/galeri-2', 'poster-tur/foto/galeri-3', 'poster-tur/foto/galeri-4'];
const UCAPAN: [string, string][] = [
  ['Alya & Reza', 'Akhirnya terbit juga edisi yang paling ditunggu satu kantor.'],
  ['Keluarga Bapak Surya', 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Sampai bertemu di hari bahagia kalian.'],
  ['Dinda', 'Selamat! Sampulnya mau aku simpan sampai kalian punya cucu.'],
  ['Teman kos Dago', 'Bahagia selalu, jangan lupa bagi-bagi kue.'],
];

export function propsDemoMajalah(): UndanganProps {
  const p = propsDemoBoarding();
  return {
    ...p,
    acara: { ...p.acara, potongMempelai1: 'p1', potongMempelai2: 'p2', galeriKeterangan: [] },
    ucapan: UCAPAN.map(([nama, pesan], i) => ({ ...p.ucapan[0], id: `demo-${i}`, nama, pesan })),
    tautan: { ...p.tautan, foto: (slot, n) => `/${n == null ? FOTO[slot] ?? `poster-tur/foto/${slot}` : GALERI[n]}.webp` },
  };
}
