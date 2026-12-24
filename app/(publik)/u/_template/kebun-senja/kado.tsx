'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KOPER, SEMBUR } from './aset';
import { ding, genjreng, kayu } from './bunyi';

/** Peti anyaman berpita. Isinya hanya hiasan; rekening dan alamat selalu terbaca di bawahnya. */
export default function Kado({ d }: { d: DataKado }) {
  const peti = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button
        ref={peti} type="button" className={`kb-koper${buka ? ' kb-terbuka' : ''}`} aria-pressed={buka} aria-label={buka ? 'Tutup peti' : 'Buka peti'}
        onClick={() => { kayu(); getar(10); if (!buka) { genjreng(1); sembur(peti.current, SEMBUR, { x: 50, y: 52, n: 18, jauh: 150 }); } setBuka(!buka); }}
      >
        <img src={KOPER.tutup.src} alt="" width={KOPER.tutup.w} height={KOPER.tutup.h} loading="lazy" draggable={false} />
        <img src={KOPER.buka.src} alt="" width={KOPER.buka.w} height={KOPER.buka.h} loading="lazy" draggable={false} />
      </button>
      <div className="kb-kertas"><KadoDasar d={d} saatSalin={() => ding(3)} /></div>
    </>
  );
}
