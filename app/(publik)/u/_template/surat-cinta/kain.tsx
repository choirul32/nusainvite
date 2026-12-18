'use client';

import { useState } from 'react';
import { desis } from './bunyi';

/* Kain dijemur: ketuk sehelai kain untuk melihat padanannya. Kain bergoyang kuat sekali lalu kembali
   mengayun pelan (animasi CSS). */

export type DataKain = { label: string; warna: string; padanan: string };

const AWAL = 'Ketuk sehelai kain untuk melihat padanan busananya.';

export default function Kain({ kain }: { kain: DataKain[] }) {
  const [aktif, setAktif] = useState<number | null>(null);
  const [goyang, setGoyang] = useState<number | null>(null);
  const terpilih = aktif === null ? null : kain[aktif];

  return (
    <>
      <div className="sc-jemuran sc-muncul">
        <svg className="sc-tali" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q150 44 300 6" /></svg>
        {kain.map((k, i) => (
          <button
            key={`${k.label}-${i}`}
            className={`sc-kain${goyang === i ? ' sc-goyang' : ''}`} type="button" aria-pressed={aktif === i}
            style={{ ['--k' as string]: k.warna, ['--tunda' as string]: `${[-1, -2.6, -0.4][i % 3]}s` }}
            onClick={() => { setAktif(i); setGoyang(i); desis(0.25, 1200, 0.6, 0.12); }}
            onAnimationEnd={(e) => { if (e.animationName === 'sc-ayun-kuat') setGoyang(null); }}
          >
            <i className="sc-jepit" aria-hidden="true" />
            <span className="sc-potong" aria-hidden="true" />
            <b>{k.label}</b>
          </button>
        ))}
      </div>
      <div className="sc-padanan sc-muncul" style={terpilih ? { ['--k' as string]: terpilih.warna } : undefined}>
        <i />
        <p key={aktif ?? -1} className={aktif === null ? undefined : 'sc-ganti'} aria-live="polite">{terpilih ? terpilih.padanan : AWAL}</p>
      </div>
    </>
  );
}
