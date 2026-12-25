import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { propsDemoAdat } from '../adat/demo.ts';
import { FOTO_CONTOH } from './data.ts';

/* Template HTML (public/prototipe/<kode>/). Demo memakai data seri adat dengan foto contoh bawaan prototipe. */
export const KODE_HTML = [
  'koran-pagi', 'obrolan-hp', 'kaset-kita', 'empat-musim', 'laut-dalam', 'layang-layang', 'lipat-origami', 'bunga-garis', 'terminal-cinta', 'kampung-piksel', 'tirai-manik', 'neon-hujan', 'huruf-besar', 'ubin-kinetik', 'aurora-utara', 'komik-cinta', 'taman-pasir', 'gelombang-janji', 'kota-isometrik', 'kartu-pos',
] as const;

const SLOT: Record<string, string> = { p1: 'putih-wanita', p2: 'putih-pria', m1: 'putih-wanita', m2: 'putih-pria', sampul: 'galeri-3' };

export function propsDemoHtml(): UndanganProps {
  const p = propsDemoAdat('kain-sutra');
  return { ...p, tautan: { ...p.tautan, foto: (slot, n) => `${FOTO_CONTOH}${n != null ? `galeri-${n + 1}` : SLOT[slot] ?? 'galeri-1'}.webp` } };
}
