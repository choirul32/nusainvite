'use client';

import { useRef, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR } from './aset';
import { denting } from './bunyi';

/** Foto berbingkai tumpal yang menghadap ke dalam. Diketuk, bunga dan kupu-kupunya berhamburan. */
export default function Potret({ nama, ke, children }: { nama: string; ke: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div ref={el} className={`bb-potret${ke ? ' bb-potret-dua' : ''}`}>
      <span className="bb-foto">{children}</span>
      <button type="button" aria-label={`Taburi bunga di foto ${nama}`} onClick={() => { denting(ke + 1); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 42, n: 18, jauh: 160 }); }} />
    </div>
  );
}
