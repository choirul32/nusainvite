import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { propsDemoBoarding } from '../boarding-pass/demo.ts';

/* Data demo publik (/demo/diorama-kertas): potret, kisah, dan galeri memakai ilustrasi kertas potong
   bawaan template. Tautan /diorama-kertas dialihkan ke sini. */
const GALERI: [string, string][] = [
  ['gerbang', 'Gerbang bunga'], ['nadya', 'Hari pemotretan'], ['kampus', 'Awal bertemu'],
  ['arka', 'Potret pagi'], ['sampul', 'Senja berdua'], ['keluarga', 'Restu keluarga'],
];

export function propsDemoDiorama(): UndanganProps {
  const p = propsDemoBoarding();
  return {
    ...p,
    acara: {
      ...p.acara, fotoSampul: '', fotoMempelai1: '', fotoMempelai2: '',
      galeri: GALERI.map(([g]) => g), galeriKeterangan: GALERI.map(([, k]) => k),
    },
    tautan: { ...p.tautan, foto: (_slot, n) => `/diorama-kertas/gambar/${GALERI[n ?? 0][0]}.webp` },
  };
}
