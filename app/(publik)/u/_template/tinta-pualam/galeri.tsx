'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { kertas } from './bunyi';
import Kertas from './kertas';
import type { NamaPalet, NamaPola } from './resep';

const SISA: [NamaPola, NamaPalet][] = [['bulu', 'bata'], ['halus', 'lumut'], ['zigzag', 'nila'], ['silang', 'toska'], ['ombak', 'bata']];
const MIRING = [-2.6, 2.2, 1.6, -1.8, 2.6, -2.2];

/** Foto di sobekan kertas bersepuh emas, tiap foto di atas guntingan marmer yang berbeda. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className={`tp-galeri${foto.length === 1 ? ' tp-satu' : ''}`}>
        {foto.map((f, i) => {
          const [pola, palet] = SISA[i % SISA.length];
          return (
            <li key={i} className="ad-muncul" style={{ '--miring': `${MIRING[i % 6]}deg` } as CSSProperties}>
              <Kertas pola={pola} palet={palet} benih={i + 2} besar={0.8} />
              <button type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { kertas(); setBesar(i); }}><img src={f.src} alt="" loading="lazy" draggable={false} /></button>
              {f.ket ? <p>{f.ket}</p> : null}
            </li>
          );
        })}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
