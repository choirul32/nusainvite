'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { tik } from './bunyi';

/** Foto berbingkai bersudut di atas potongan kertas bermotif. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className="tk-galeri">
        {foto.map((f, i) => (
          <li key={i} className={`ad-muncul tk-g${i % 4}`}>
            <button type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { tik(i); setBesar(i); }}><i aria-hidden="true" /><i aria-hidden="true" /><span><img src={f.src} alt="" loading="lazy" draggable={false} /></span></button>
            {f.ket ? <p>{f.ket}</p> : null}
          </li>
        ))}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
