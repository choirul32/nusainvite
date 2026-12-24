'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { PETI, SEMBUR } from './aset';
import { denting, kotak } from './bunyi';

/** Peti bintang: diketuk, cahayanya memancar lurus. Rekening di bawahnya selalu terbaca. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  return (
    <>
      <button ref={el} type="button" className={`rk-peti${n ? ' rk-pancar' : ''}`} aria-label="Pancarkan cahaya peti bintang" onClick={() => { setN(n + 1); kotak(); getar(12); sembur(el.current, SEMBUR, { x: 48, y: 52, n: 20, jauh: 170 }); }}>
        <span key={n} aria-hidden="true">{Array.from({ length: 7 }, (_, i) => <i key={i} />)}</span>
        <img src={PETI.src} alt="" width={PETI.w} height={PETI.h} loading="lazy" draggable={false} />
      </button>
      <div className="rk-lembar"><KadoDasar d={d} saatSalin={() => denting(4)} /></div>
    </>
  );
}
