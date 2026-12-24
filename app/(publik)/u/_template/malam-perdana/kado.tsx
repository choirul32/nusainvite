'use client';
/* eslint-disable @next/next/no-img-element */

import { useState } from 'react';
import KadoDasar from '../adat/kado';
import { getar } from '../popup-jawa/gerak';
import type { DataKado } from '../popup-jawa/tipe';
import { PROYEKTOR } from './aset';
import { dengung, ding, jeglek } from './bunyi';

/** Proyektor yang menyorot layar rekening. Layarnya tetap terbaca walau proyektornya mati. */
export default function Kado({ d }: { d: DataKado }) {
  const [nyala, setNyala] = useState(false);
  const tekan = () => { jeglek(); getar(12); if (!nyala) dengung(); setNyala(!nyala); };
  return (
    <div className={`mp-proyeksi${nyala ? ' mp-terang' : ''}`}>
      <i className="mp-berkas" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</i>
      <button type="button" className="mp-proyektor" tabIndex={-1} aria-hidden="true" onClick={tekan}>
        <img src={PROYEKTOR.src} alt="" width={PROYEKTOR.w} height={PROYEKTOR.h} loading="lazy" draggable={false} />
      </button>
      <button type="button" className="ad-tombol" aria-pressed={nyala} onClick={tekan}>{nyala ? 'Matikan' : 'Nyalakan'}</button>
      <div className="mp-layar-kado"><KadoDasar d={d} saatSalin={() => ding(3)} /></div>
    </div>
  );
}
