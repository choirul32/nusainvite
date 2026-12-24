'use client';

import { useState } from 'react';
import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { gemerincing } from './bunyi';
import { Kupu } from './panggung';

/** Kupu-kupu emas terbang melintas tiap kali rekening atau alamat tersalin. */
export default function Kado({ d }: { d: DataKado }) {
  const [ke, setKe] = useState(0);
  return (
    <>
      <span key={ke} className={`mn-kawanan${ke ? ' mn-lepas' : ''}`} aria-hidden="true">{[5, 6, 7].map((n) => <Kupu key={n} n={n} />)}</span>
      <KadoDasar d={d} saatSalin={() => { setKe((k) => k + 1); gemerincing(); }} />
    </>
  );
}
