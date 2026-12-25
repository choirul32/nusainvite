'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { PITA, TANGKAI, type NamaTangkai } from './aset';
import { petikan } from './bunyi';

const TERSELIP: NamaTangkai[] = ['popi', 'pakis', 'kosmos', 'gandum', 'pansy', 'renda'];

/** Foto di album: tiap foto ditahan sudut kertas, dengan setangkai bunga pres menyilang di atasnya. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className={`hb-album${foto.length === 1 ? ' hb-album-satu' : ''}`}>
        {foto.map((f, i) => {
          const t = TANGKAI[TERSELIP[i % TERSELIP.length]];
          return (
            <li key={i} className="ad-muncul">
              <figure className="hb-cetak">
                <button type="button" aria-label={`Perbesar: ${f.alt}`} onClick={() => { petikan(i); setBesar(i); }}><img src={f.src} alt="" loading="lazy" draggable={false} /><span className="hb-siku" aria-hidden="true"><i /><i /><i /><i /></span></button>
                {f.ket ? <figcaption>{f.ket}</figcaption> : null}
                <span className="hb-selip" aria-hidden="true"><img src={t.src} alt="" width={t.w} height={t.h} loading="lazy" draggable={false} /><img src={PITA.src} alt="" width={PITA.w} height={PITA.h} loading="lazy" draggable={false} /></span>
              </figure>
            </li>
          );
        })}
      </ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
