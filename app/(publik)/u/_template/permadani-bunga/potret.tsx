'use client';

import { useRef, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR } from './aset';
import { denting } from './bunyi';
import Tenunan from './tenunan';

/** Foto di bingkai tenun berumbai. Diketuk, bunga tenunnya berhamburan. */
export default function Potret({ nama, ke, children }: { nama: string; ke: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  return (
    <div ref={el} className={`pb-potret pb-b-${ke ? 'merah' : 'mustar'}`}>
      <Tenunan ke={ke} kelas="pb-foto">{children}</Tenunan>
      <button type="button" aria-label={`Taburi bunga di foto ${nama}`} onClick={() => { denting(ke + 1); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 44, n: 18, jauh: 160 }); }} />
    </div>
  );
}
