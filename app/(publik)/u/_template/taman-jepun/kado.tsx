'use client';

import { useState } from 'react';
import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { kicau } from './bunyi';

/** Jalak melintas setiap kali rekening atau alamat tersalin. */
export default function Kado({ d }: { d: DataKado }) {
  const [ke, setKe] = useState(0);
  return (
    <>
      <span className="tj-lintas" aria-hidden="true"><i key={ke}><b /></i></span>
      <KadoDasar d={d} saatSalin={() => { setKe((k) => k + 1); kicau(0.3); }} />
    </>
  );
}
