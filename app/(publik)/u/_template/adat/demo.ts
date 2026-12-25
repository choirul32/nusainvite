import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { propsDemoBoarding } from '../boarding-pass/demo.ts';

/* Data demo publik seri adat: pasangan fiktif yang sama (gambar buatan AI) dalam busana tiap adat.
   Foto galeri dan sampul dipinjam dari demo Lampung supaya wajahnya tetap sama. */

const SLOT: Record<string, string> = { p1: 'wanita', p2: 'pria', m1: 'potret-wanita', m2: 'potret-pria' };
const GALERI = '/lampung/pepadun/demo-galeri-';

const UCAPAN: [string, string][] = [
  ['Alya & Reza', 'Selamat, Rani dan Dimas! Semoga rumah tangganya selalu teduh dan penuh tawa.'],
  ['Keluarga Bapak Surya', 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.'],
  ['Dinda', 'Akhirnya! Aku sudah siapkan kebaya dari bulan lalu.'],
  ['Pak Hendra', 'Bahagia selalu untuk kalian berdua. Sampai bertemu di hari akad.'],
  ['Bu Ratna', 'Ibu ikut terharu. Saling jaga dan saling sabar, Nak.'],
  ['Fajar', 'Dari dulu sudah kelihatan cocok. Lancar sampai hari H!'],
  ['Tim futsal', 'Dimas boleh absen latihan sebulan. Selamat menempuh hidup baru!'],
];

/* Template yang demonya memakai data ini. Dijaga tests/seri-adat.test.ts. */
export const KODE_ADAT = ['payung-geulis', 'taman-jepun', 'suntiang', 'palang-pintu', 'layar-pinisi'] as const;
/* Seri taman (docs/product/seri-taman.md) memakai data demo dan pola yang sama. */
export const KODE_TAMAN = ['rumah-mawar', 'telaga-teratai', 'ladang-matahari', 'rimba-anggrek', 'taman-wijayakusuma'] as const;
/* Seri pesta (docs/product/seri-pesta.md). */
export const KODE_PESTA = ['pasar-malam'] as const;
/* Seri laris (docs/product/seri-laris.md). */
export const KODE_LARIS = ['gerbang-cahaya', 'kain-sutra', 'kebun-senja', 'malam-perdana', 'rasi-kita', 'tinta-pualam', 'retak-emas', 'taman-kubis', 'menara-emas', 'ukir-jati', 'dinding-bunga', 'batik-buketan', 'herbarium', 'lukisan-lama', 'permadani-bunga'] as const;

export function propsDemoAdat(kode: string): UndanganProps {
  const p = propsDemoBoarding();
  return {
    ...p,
    acara: {
      ...p.acara, potongMempelai1: 'p1', potongMempelai2: 'p2',
      galeriKeterangan: ['Sore di dermaga', 'Kopi yang selalu dingin karena cerita', 'Hari lamaran', 'Satu payung berdua'],
    },
    ucapan: UCAPAN.map(([nama, pesan], i) => ({ ...p.ucapan[0], id: `demo-${i}`, nama, pesan })),
    tautan: { ...p.tautan, foto: (slot, n) => (n != null ? `${GALERI}${n + 1}.webp` : slot === 'sampul' ? `${GALERI}3.webp` : `/${kode}/demo-${SLOT[slot] ?? slot}.webp`) },
  };
}
