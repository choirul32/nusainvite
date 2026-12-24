'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState, type ReactNode } from 'react';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { SEMBUR, SISIR } from './aset';
import { sapu } from './bunyi';
import Kertas from './kertas';
import type { NamaPalet, NamaPola } from './resep';

const LEMBAR: [NamaPola, NamaPalet, number][] = [['bulu', 'lumut', 1], ['zigzag', 'bata', 0.9], ['silang', 'nila', 1.1], ['ombak', 'toska', 1], ['halus', 'bata', 1.3], ['bulu', 'nila', 1.1]];

/** Potret di bingkai kertas marmer bersudut potong. Diketuk, sisir lewat dan kertas bingkainya berganti pola. */
export default function Potret({ nama, mulai, children }: { nama: string; mulai: number; children: ReactNode }) {
  const el = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  const [pola, palet, besar] = LEMBAR[(mulai + n) % LEMBAR.length];
  return (
    <button ref={el} type="button" className="tp-potret" aria-label={`Ganti kertas bingkai ${nama}`} onClick={() => { setN(n + 1); sapu(); getar(10); sembur(el.current, SEMBUR, { x: 50, y: 30, n: 12, jauh: 130 }); }}>
      <span className="tp-mat" key={n}><Kertas pola={pola} palet={palet} benih={mulai * 3 + n + 1} besar={besar} /></span>
      <span className="tp-foto">{children}</span>
      <img key={`s${n}`} className={`tp-sisir${n ? ' tp-lewat' : ''}`} src={SISIR.src} alt="" width={SISIR.w} height={SISIR.h} loading="lazy" draggable={false} />
    </button>
  );
}
