'use client';

import { createContext, useContext } from 'react';

/* Dari Kerangka ke bagian: toast, dan jawaban absen untuk baris "Kehadiran Anda" di nilai akhir. */

export type Kehadiran = 'hadir' | 'tidak' | null;
export type Rapor = { toast: (teks: string) => void; hadir: Kehadiran; setHadir: (h: Kehadiran) => void };

export const KonteksRapor = createContext<Rapor>({ toast: () => {}, hadir: null, setHadir: () => {} });

export const useRapor = () => useContext(KonteksRapor);
