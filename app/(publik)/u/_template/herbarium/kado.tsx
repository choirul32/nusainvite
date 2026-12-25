'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KADO, SEMBUR } from './aset';
import { denting, kayu } from './bunyi';
import Kartu from './kartu';

/** Kotak spesimen yang bisa dibuka; rekening dan alamat selalu terbaca di bawahnya. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  const ketuk = () => { setBuka(!buka); kayu(); getar(12); if (!buka) { denting(); sembur(el.current, SEMBUR, { x: 50, y: 60, n: 22, jauh: 180 }); } };
  return (
    <>
      <button ref={el} type="button" className={`hb-kotak${buka ? ' hb-buka' : ''}`} aria-pressed={buka} aria-label="Buka kotak spesimen" onClick={ketuk}>
        <img src={KADO.buka.src} alt="" width={KADO.buka.w} height={KADO.buka.h} loading="lazy" draggable={false} />
        <img src={KADO.tutup.src} alt="" width={KADO.tutup.w} height={KADO.tutup.h} loading="lazy" draggable={false} />
      </button>
      <Kartu pasang="pita" tangkai={[null, 'pansy']}><KadoDasar d={d} saatSalin={() => denting(3)} /></Kartu>
    </>
  );
}
