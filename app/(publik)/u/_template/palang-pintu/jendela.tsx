'use client';

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { bunyiJendela } from './bunyi';

/** Galeri: daun jendela krepyak terangkat satu per satu dan memperlihatkan fotonya. */
export default function Jendela({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className="pp-jendela">
        {foto.map((f, i) => (
          <li key={f.src} className="ad-muncul">
            <button type="button" aria-label={`Perbesar foto: ${f.alt}`} onClick={() => { bunyiJendela(); setBesar(i); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt="" loading="lazy" draggable={false} />
              <i aria-hidden="true" />
            </button>
            {f.ket ? <p>{f.ket}</p> : null}
          </li>
        ))}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
