'use client';

import { useEffect, useState } from 'react';

export type Sisa = { hari: number; jam: number; menit: number; detik: number };

/** Sisa waktu ke `target`. `null` sebelum hidrasi supaya HTML server dan klien sama; semua nol = sudah tiba. */
export function useHitung(target: string): Sisa | null {
  const [sisa, setSisa] = useState<number | null>(null);
  useEffect(() => {
    const tujuan = new Date(target).getTime();
    if (!Number.isFinite(tujuan)) return;
    const hitung = () => setSisa(Math.max(0, Math.floor((tujuan - Date.now()) / 1000)));
    hitung();
    const jam = setInterval(hitung, 1000);
    return () => clearInterval(jam);
  }, [target]);
  if (sisa === null) return null;
  return { hari: Math.floor(sisa / 86400), jam: Math.floor(sisa / 3600) % 24, menit: Math.floor(sisa / 60) % 60, detik: sisa % 60 };
}

export const sudahTiba = (s: Sisa | null) => s !== null && s.hari + s.jam + s.menit + s.detik === 0;
export const dua = (n: number) => String(n).padStart(2, '0');
