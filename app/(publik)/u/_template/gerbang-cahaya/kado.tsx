'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import KadoDasar from '../adat/kado';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { KOTAK } from './aset';
import { engsel, kaca, suara } from './bunyi';
import { bintang } from './pola';

/** Kotak berukir. Mengetuknya membuka tutup dan menerbangkan cahaya; rekeningnya terbaca tanpa dibuka. */
export default function Kado({ d }: { d: DataKado }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" className={`gc-kotak${buka ? ' gc-buka' : ''}`} aria-pressed={buka} aria-label={buka ? 'Tutup kotak berukir' : 'Buka kotak berukir'} onClick={() => { setBuka(!buka); engsel(); getar(12); if (!buka) setTimeout(suara.mekar, 180); }}>
        <i className="gc-sinar" aria-hidden="true" />
        {KOTAK.map((g, i) => <img key={i} className={`gc-kotak-${i}`} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />)}
        <svg viewBox="-100 -100 200 200" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <path key={i} d={bintang(8, 7, 5)} style={{ '--x': `${Math.sin(i * 2.4) * (30 + i * 5)}px`, '--y': `${-50 - ((i * 37) % 70)}px`, '--i': i } as React.CSSProperties} />)}</svg>
      </button>
      <div className="gc-kartu gc-kartu-kado"><KadoDasar d={d} saatSalin={() => kaca(4)} /></div>
    </>
  );
}
