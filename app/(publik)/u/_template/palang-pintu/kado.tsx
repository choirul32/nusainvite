'use client';

import { useRef } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { SERPIH } from './aset';
import { bunyiDor } from './bunyi';

/** Serpihan kertas meletus tiap kali rekening atau alamat tersalin. */
export default function Kado({ d }: { d: DataKado }) {
  const kotak = useRef<HTMLDivElement>(null);
  const serpihan = useRef<KendaliHujan>(null);
  return (
    <div ref={kotak} className="pp-kado">
      <KadoDasar d={d} saatSalin={() => { serpihan.current?.ledak((kotak.current?.clientWidth ?? 300) / 2, 170, 34, 420, -Math.PI / 2); bunyiDor(); bunyiDor(0.12); }} />
      <HujanBunga ref={serpihan} butir={SERPIH} jumlah={0} turun={[150, 230]} mulai="manual" />
    </div>
  );
}
