'use client';

import { createContext, useContext, type ReactNode } from 'react';

/* Pindah ke halaman majalah lain berdasarkan kuncinya, dari komponen mana pun di dalam buku. */
export const KonteksPindah = createContext<(kunci: string) => void>(() => { /* di luar buku: tidak ada halaman */ });

export function KeHalaman({ kunci, kelas, children }: { kunci: string; kelas?: string; children: ReactNode }) {
  const pindah = useContext(KonteksPindah);
  return <button className={kelas} type="button" onClick={() => pindah(kunci)}>{children}</button>;
}
