'use client';

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import Rumpun from '../adat/rumpun';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { HIAS_RAM } from './aset';
import { bunyiPiring } from './bunyi';

/* Galeri: foto terentang di bingkai sulam bundar yang digantung benang, berputar seperti koin saat muncul. */
export default function RamGaleri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className="mn-ram">
        {foto.map((f, i) => (
          <li key={f.src} className="ad-muncul">
            <button type="button" aria-label={`Perbesar foto: ${f.alt}`} onClick={() => { bunyiPiring(i); setBesar(i); }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={f.src} alt="" loading="lazy" draggable={false} />
            </button>
            <Rumpun helai={HIAS_RAM[i % HIAS_RAM.length]} kelas="mn-hias-ram" jeda={130} mulai={650} />
            {f.ket ? <p>{f.ket}</p> : null}
          </li>
        ))}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
