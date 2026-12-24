'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { kaca } from './bunyi';
import { lengkung } from './pola';

/** Foto di jendela lengkung. Kisi geometrisnya membuka berbentuk bintang saat jendelanya terlihat. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  const lebar = (i: number) => foto.length % 2 === 1 && i === 0;
  return (
    <>
      <ul className="gc-galeri">
        {foto.map((f, i) => (
          <li key={i} className={`ad-muncul${lebar(i) ? ' gc-lebar' : ''}`}>
            <button type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { kaca(i); setBesar(i); }}>
              <span className="gc-foto"><img src={f.src} alt="" loading="lazy" draggable={false} /><i /></span>
              <svg viewBox={lebar(i) ? '-3 -3 206 166' : '-3 -3 106 156'} aria-hidden="true"><path d={lebar(i) ? lengkung(200, 160, 84) : lengkung(100, 150, 58)} fill="none" stroke="#b98a34" strokeWidth="5" /><path d={lebar(i) ? lengkung(200, 160, 84) : lengkung(100, 150, 58)} fill="none" stroke="#fdf6e3" strokeWidth="2" /></svg>
            </button>
            {f.ket ? <p>{f.ket}</p> : null}
          </li>
        ))}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
