'use client';

import { useCallback, useRef } from 'react';
import { useGulir } from '../laris/gulir';

/** Cahaya jendela yang jatuh di bagian ini dan bergeser pelan mengikuti guliran. */
export default function Jendela({ kelas = '' }: { kelas?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const gambar = useCallback((p: number, e: HTMLElement) => { (e.firstElementChild as HTMLElement).style.transform = `translate3d(${(p - 0.5) * 90}px,${(p - 0.5) * 170}px,0)`; }, []);
  useGulir(el, gambar);
  return <div ref={el} className={`ks-jendela ${kelas}`} aria-hidden="true"><div><i /><i /></div></div>;
}
