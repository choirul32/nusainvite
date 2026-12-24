'use client';

import { useState, type ReactNode } from 'react';
import { getar } from '../popup-jawa/gerak';
import { RAGAM } from './bidang';
import { kertas } from './bunyi';
import { Bidang, Butiran, Lampu } from './hiasan';

/** Poster film di etalase berlampu. Diketuk, poster berikutnya digulung turun menutup yang lama. */
export default function Poster({ nama, mulai, children }: { nama: string; mulai: number; children: ReactNode }) {
  const [ke, setKe] = useState(mulai);
  const gaya = (i: number) => ({ ragam: RAGAM[i % RAGAM.length], benih: i * 7 + 2 });
  return (
    <button type="button" className={`mp-poster mp-gaya-${ke % 4}`} aria-label={`Ganti poster ${nama}`} onClick={() => { setKe((v) => v + 1); kertas(); getar(8); }}>
      <span className="mp-kertas-poster">
        {ke > mulai ? <Bidang key={`l${ke}`} {...gaya(ke - 1)} /> : null}
        <Bidang key={ke} {...gaya(ke)} kelas={ke > mulai ? 'mp-turun' : ''} />
        <span className="mp-foto">{children}</span>
        <Butiran />
      </span>
      <Lampu jarak={15} />
    </button>
  );
}
