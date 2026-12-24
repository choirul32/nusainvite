'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { useGulir } from '../laris/gulir';

/** Daftar dengan benang jahit di tepinya; panjang benang mengikuti guliran. */
export default function Benang({ children }: { children: ReactNode }) {
  const el = useRef<HTMLOListElement>(null);
  const gambar = useCallback((p: number, e: HTMLElement) => e.style.setProperty('--jahit', String(p >= 0.5 ? Math.min(1, 0.55 + (p - 0.5) * 1.6) : p * 1.1)), []);
  useGulir(el, gambar);
  return <ol ref={el} className="ks-kisah">{children}</ol>;
}
