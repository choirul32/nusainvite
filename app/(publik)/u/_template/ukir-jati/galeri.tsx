'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import type { OpsiPapan } from './bentuk';
import { petikan } from './bunyi';
import Relief from './relief';

const RELUNG: OpsiPapan[] = [
  { pita: 'tumpal', kode: 'emas', rumpun: [3], benih: 31 }, { pita: 'sulur', rumpun: [1], benih: 32, bunga: 'ketupat' }, { pita: 'awan', rumpun: [0], benih: 33 },
  { pita: 'patran', kode: 'emas', rumpun: [2], benih: 34, bunga: 'ketupat' }, { pita: 'sulur', kode: 'emas', rumpun: [0], benih: 35 }, { pita: 'tumpal', rumpun: [1], benih: 36 },
];

/** Foto di relung-relung dinding. Ukuran dan ukirannya sengaja tidak seragam. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className={`uj-galeri${foto.length === 1 ? ' uj-satu' : ''}`}>
        {foto.map((f, i) => (
          <li key={i}>
            <div>
              <img src={f.src} alt="" loading="lazy" draggable={false} />
              <Relief b={{ jenis: 'papan', ...RELUNG[i % RELUNG.length], l: 15, besar: 0.56, bolong: true, rupa: { tanah: i % 2 ? 'gelap' : 'hijau', tebal: 9 } }} />
              <button type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { petikan(i); setBesar(i); }} />
            </div>
            {f.ket ? <p>{f.ket}</p> : null}
          </li>
        ))}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
