'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { Hampar as Mesin } from './mesin-hampar';

/** Petak bunga di tepi bawah bagian; menyibak saat jari atau kursor lewat. `geser` 0-1 = mulai dari petak mana. */
export default function Hampar({ src, geser = 0, kelas = '' }: { src: string; geser?: number; kelas?: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!kanvas.current) return;
    const m = new Mesin(kanvas.current, src, geser, kurangiGerak());
    return () => m.lepas();
  }, [src, geser]);
  return <canvas ref={kanvas} className={`tm-hampar ${kelas}`} aria-hidden="true" />;
}
