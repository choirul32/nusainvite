'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { desir } from './bunyi';
import Singkap from './singkap';

/** Foto besar dan kecil bergantian, masing-masing tersingkap saat sampai di tengah layar. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className="ks-galeri">
        {foto.map((f, i) => (
          <li key={i}>
            <Singkap kelas="ks-foto" arah={i % 2 ? -1 : 1}>
              <button type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { desir(0.4); setBesar(i); }}><img src={f.src} alt="" loading="lazy" draggable={false} /></button>
            </Singkap>
            {f.ket ? <p>{f.ket}</p> : null}
          </li>
        ))}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
