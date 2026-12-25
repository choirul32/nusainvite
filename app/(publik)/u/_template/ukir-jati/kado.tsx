'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { PETI, SEMBUR_EMAS } from './aset';
import { denting, derit } from './bunyi';
import { Papan } from './papan';

/** Peti ukir yang bisa dibuka tutup; rekening dan alamat selalu terbaca di bawahnya. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [buka, setBuka] = useState(false);
  const ketuk = () => { setBuka(!buka); derit(); getar(12); if (!buka) { denting(); sembur(el.current, SEMBUR_EMAS, { x: 50, y: 52, n: 22, jauh: 170 }); } };
  return (
    <>
      <button ref={el} type="button" className={`uj-peti${buka ? ' uj-buka' : ''}`} aria-pressed={buka} aria-label="Buka peti ukir" onClick={ketuk}>
        <img src={PETI.buka.src} alt="" width={PETI.buka.w} height={PETI.buka.h} loading="lazy" draggable={false} />
        <img src={PETI.tutup.src} alt="" width={PETI.tutup.w} height={PETI.tutup.h} loading="lazy" draggable={false} />
      </button>
      <Papan o={{ pita: 'tumpal', rumpun: [1, 3], benih: 61, l: 24, besar: 0.8, rupa: { tanah: 'merah' } }}><KadoDasar d={d} saatSalin={() => denting(3)} /></Papan>
    </>
  );
}
