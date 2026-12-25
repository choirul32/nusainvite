'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KADO, SEMBUR } from './aset';
import { denting, kayu } from './bunyi';

/** Peti berlukis yang bisa dibuka; rekening dan alamat selalu terbaca di bawahnya. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  const ketuk = () => { setBuka(!buka); kayu(); getar(12); if (!buka) { denting(); sembur(el.current, SEMBUR, { x: 50, y: 52, n: 22, jauh: 190 }); } };
  return (
    <>
      <button ref={el} type="button" className={`ll-peti${buka ? ' ll-peti-buka' : ''}`} aria-pressed={buka} aria-label="Buka peti berlukis" onClick={ketuk}>
        <img src={KADO.buka.src} alt="" width={KADO.buka.w} height={KADO.buka.h} loading="lazy" draggable={false} />
        <img src={KADO.tutup.src} alt="" width={KADO.tutup.w} height={KADO.tutup.h} loading="lazy" draggable={false} />
      </button>
      <div className="ll-label"><div className="ll-isi"><KadoDasar d={d} saatSalin={() => denting(3)} /></div></div>
    </>
  );
}
