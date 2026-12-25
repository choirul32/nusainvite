'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { SEMBUR, TAS } from './aset';
import { denting, kibas } from './bunyi';

/** Tas permadani yang bisa dibuka; rekening dan alamat selalu terbaca di bawahnya. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  const ketuk = () => { setBuka(!buka); kibas(); getar(12); if (!buka) { denting(); sembur(el.current, SEMBUR, { x: 50, y: 40, n: 20, jauh: 170 }); } };
  return (
    <>
      <button ref={el} type="button" className={`pb-tas${buka ? ' pb-buka' : ''}`} aria-pressed={buka} aria-label="Buka tas permadani" onClick={ketuk}>
        <img src={TAS.buka.src} alt="" width={TAS.buka.w} height={TAS.buka.h} loading="lazy" draggable={false} />
        <img src={TAS.tutup.src} alt="" width={TAS.tutup.w} height={TAS.tutup.h} loading="lazy" draggable={false} />
      </button>
      <div className="pb-panel"><div className="pb-wol pb-b-merah"><KadoDasar d={d} saatSalin={() => denting(3)} /></div></div>
    </>
  );
}
