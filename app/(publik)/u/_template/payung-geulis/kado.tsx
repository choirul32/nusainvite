'use client';

import { useState, type CSSProperties } from 'react';
import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { SAMPING, SAWER } from './aset';
import { bunyiKoin } from './bunyi';

/* Payung terbalik menampung sawer. Benda jatuh sekali saat bagian terlihat, dan lagi tiap kali tamu
   menyalin rekening atau alamat. */
const JATUH = [0, 2, 1, 5, 3, 0, 4, 1];

export default function Kado({ d }: { d: DataKado }) {
  const [ke, setKe] = useState(0);
  return (
    <>
      <div className="pg-tampung" aria-hidden="true">
        {JATUH.map((n, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={`${ke}-${i}`} src={SAWER[n].src} alt="" loading="lazy" draggable={false} style={{ '--i': i, '--x': `${28 + ((i * 29) % 46)}%`, '--r': `${(i * 97) % 360}deg` } as CSSProperties} />
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pg-terbalik" src={SAMPING[0].src} alt="" width={SAMPING[0].w} height={SAMPING[0].h} loading="lazy" draggable={false} />
      </div>
      <KadoDasar d={d} saatSalin={() => { setKe((k) => k + 1); [0.3, 0.45, 0.62, 0.8].forEach(bunyiKoin); }} />
    </>
  );
}
