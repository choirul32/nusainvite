'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from 'react';
import KadoDasar from '../adat/kado';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KADO, SEMBUR } from './aset';
import { kotak, tetes } from './bunyi';

/** Bingkisan berbungkus kertas marmer: diketuk, ia melompat dan serpih emasnya tersembur. */
export default function Kado({ d }: { d: DataKado }) {
  const el = useRef<HTMLButtonElement>(null);
  const [n, setN] = useState(0);
  return (
    <>
      <button ref={el} type="button" className="tp-bingkisan" aria-label="Goyangkan bingkisan" onClick={() => { setN(n + 1); kotak(); getar(12); sembur(el.current, SEMBUR, { x: 52, y: 30, n: 20, jauh: 170 }); }}>
        <img key={n} className={n ? 'tp-goyang' : undefined} src={KADO.src} alt="" width={KADO.w} height={KADO.h} loading="lazy" draggable={false} />
      </button>
      <div className="tp-lembar"><KadoDasar d={d} saatSalin={() => tetes(4)} /></div>
    </>
  );
}
