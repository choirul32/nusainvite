'use client';
/* eslint-disable @next/next/no-img-element */

import { useState, type CSSProperties } from 'react';
import { ARAK, ONDEL } from './aset';
import { laguArak } from './bunyi';

/* Arak-arakan berjalan terus melintasi layar. Diketuk, rombongan meniup tanjidor dan melompat. Dua salinan
   barisan dipasang berurutan supaya sambungannya tidak terlihat. */
const BARIS = [ARAK[0], ARAK[1], ONDEL[1], ONDEL[0], ARAK[2], ARAK[3], ARAK[4], ARAK[5]];

export default function Arak() {
  const [ke, setKe] = useState(0);
  return (
    <button className="pp-arak" type="button" aria-label="Bunyikan tanjidor arak-arakan" onClick={() => { setKe((k) => k + 1); laguArak(); }}>
      <span className="pp-barisan">
        {[0, 1].flatMap((s) => BARIS.map((g, i) => (
          <i key={`${s}-${i}`} style={{ '--n': i } as CSSProperties}>
            <img key={ke} className={`${ke ? 'pp-lompat' : ''}${g === ONDEL[0] || g === ONDEL[1] ? ' pp-besar' : ''}`} src={g.src} alt="" width={g.w} height={g.h} draggable={false} />
          </i>
        )))}
      </span>
    </button>
  );
}
