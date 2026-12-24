'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KADO, SEMBUR } from './aset';
import { kotak, tak } from './bunyi';
import { Lempeng } from './panel';

/** Kotak porselen yang pernah pecah: diketuk, ia bergoyang dan cahaya emasnya tersembur. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  return (
    <>
      <button ref={el} type="button" className="re-kotak" aria-label="Ketuk kotak porselen" onClick={() => { setN(n + 1); kotak(); getar(12); sembur(el.current, SEMBUR, { x: 58, y: 36, n: 20, jauh: 170 }); }}>
        <img key={n} className={n ? 're-goyang' : undefined} src={KADO.src} alt="" width={KADO.w} height={KADO.h} loading="lazy" draggable={false} />
      </button>
      <Lempeng benih={31} pojok={[['ka', 'sulur'], ['kib', 'ombak']]} besar={56} kelas="re-formulir"><KadoDasar d={d} saatSalin={() => tak(4)} /></Lempeng>
    </>
  );
}
