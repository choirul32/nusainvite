import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { propsDemoBoarding } from '../boarding-pass/demo.ts';

/* Data demo publik /demo/lampung-pepadun: pasangan fiktif berbusana Pepadun (gambar buatan AI). */
const DASAR = '/lampung/pepadun/demo';
const FOTO: Record<string, string> = { p1: 'wanita', p2: 'pria', m1: 'potret-wanita', m2: 'potret-pria', sampul: 'galeri-3' };
const UCAPAN: [string, string][] = [
  ['Alya & Reza', 'Selamat, Rani dan Dimas! Semoga rumah tangganya sehangat kain yang disulam pelan-pelan.'],
  ['Keluarga Bapak Surya', 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.'],
  ['Dinda', 'Akhirnya! Aku sudah siapkan kebaya dari bulan lalu.'],
  ['Pak Hendra', 'Bahagia selalu untuk kalian berdua. Sampai bertemu di hari akad.'],
  ['Teman kantor', 'Titip satu porsi seruit, ya. Selamat menempuh hidup baru!'],
  ['Bu Ratna', 'Ibu ikut terharu. Saling jaga dan saling sabar, Nak.'],
  ['Fajar', 'Dari dulu sudah kelihatan cocok. Lancar sampai hari H!'],
];

export function propsDemoPepadun(): UndanganProps {
  const p = propsDemoBoarding();
  return {
    ...p,
    acara: {
      ...p.acara, potongMempelai1: 'p1', potongMempelai2: 'p2',
      galeriKeterangan: ['Sore di dermaga', 'Kopi yang selalu dingin karena cerita', 'Hari lamaran', 'Satu payung berdua'],
    },
    ucapan: UCAPAN.map(([nama, pesan], i) => ({ ...p.ucapan[0], id: `demo-${i}`, nama, pesan })),
    tautan: { ...p.tautan, foto: (slot, n) => `${DASAR}-${n == null ? FOTO[slot] ?? slot : `galeri-${n + 1}`}.webp` },
  };
}
