'use client';

import { createContext, useContext } from 'react';

/* Layanan bersama antarbagian template Tiket Konser: toast, konfeti, warna lampu panggung,
   dan status check-in (stub di bar atas + stempel di akhir RSVP). */

export type StatusCek = { nama: string; absen: boolean } | null;

export type Konser = {
  toast: (teks: string) => void;
  konfeti: (x: number, y: number, jumlah?: number, sebar?: number) => void;
  /** Warnai lampu panggung (swatch). null = kembali ke warna babak. */
  warnaLampu: (warna: string | null) => void;
  /** Pertunjukan penutup sesudah RSVP hadir. */
  encore: () => void;
  cek: StatusCek;
  setCek: (c: StatusCek) => void;
};

export const KonserKonteks = createContext<Konser | null>(null);

export function useKonser(): Konser {
  const k = useContext(KonserKonteks);
  if (!k) throw new Error('useKonser dipakai di luar Kerangka Tiket Konser');
  return k;
}
