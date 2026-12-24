'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { PETI, SEMBUR } from './aset';
import { peti, tak } from './bunyi';
import { Lantai, Papan } from './lantai';

/** Peti perhiasan: terbuka sendiri setelah pintu liftnya terbuka, dan menyemburkan permata saat diketuk. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Lantai pintu="permata">
        <button ref={el} type="button" className="me-peti" aria-label="Ketuk peti perhiasan" onClick={() => { peti(); getar(12); sembur(el.current, SEMBUR, { x: 50, y: 52, n: 22, jauh: 170 }); }}>
          <img src={PETI.buka.src} alt="" width={PETI.buka.w} height={PETI.buka.h} loading="lazy" draggable={false} />
          <img src={PETI.tutup.src} alt="" width={PETI.tutup.w} height={PETI.tutup.h} loading="lazy" draggable={false} />
        </button>
      </Lantai>
      <Papan kelas="me-sambung"><KadoDasar d={d} saatSalin={() => tak(4)} /></Papan>
    </>
  );
}
