'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { RUMPUN, SEMBUR } from './aset';
import { denting } from './bunyi';

/** Foto di sudut-sudut kertas dengan serumpun bunga pres. Diketuk, bunganya berhamburan. */
export default function Potret({ nama, ke, children }: { nama: string; ke: number; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  const r = RUMPUN[ke ? 3 : 0]; const s = RUMPUN[ke ? 1 : 2];
  return (
    <div ref={el} className={`hb-potret${ke ? ' hb-potret-dua' : ''}`}>
      <span className="hb-foto">{children}</span>
      <span className="hb-siku" aria-hidden="true"><i /><i /><i /><i /></span>
      <img className="hb-potret-rumpun" src={r.src} alt="" width={r.w} height={r.h} loading="lazy" draggable={false} />
      <img className="hb-potret-rumpun hb-potret-atas" src={s.src} alt="" width={s.w} height={s.h} loading="lazy" draggable={false} />
      <button type="button" aria-label={`Taburi bunga di foto ${nama}`} onClick={() => { denting(ke + 1); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 42, n: 18, jauh: 160 }); }} />
    </div>
  );
}
