'use client';

import { createContext, useContext } from 'react';

/* Layanan bersama antarbagian template Surat Cinta: status amplop dan toast. */

export type Surat = {
  /** true setelah amplop dibuka dan sampul selesai; bagian isi baru mulai bergerak sesudah ini. */
  terbuka: boolean;
  toast: (teks: string) => void;
};

export const SuratKonteks = createContext<Surat | null>(null);

export function useSurat(): Surat {
  const k = useContext(SuratKonteks);
  if (!k) throw new Error('useSurat dipakai di luar Kerangka Surat Cinta');
  return k;
}
