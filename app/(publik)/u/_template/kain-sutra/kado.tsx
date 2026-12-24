'use client';
/* eslint-disable @next/next/no-img-element */

import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { KOTAK } from './aset';
import { mutiara } from './bunyi';

export default function Kado({ d }: { d: DataKado }) {
  return (
    <>
      <img className="ks-kotak ad-m" src={KOTAK.src} alt="" width={KOTAK.w} height={KOTAK.h} loading="lazy" draggable={false} />
      <KadoDasar d={d} saatSalin={() => mutiara(3)} />
    </>
  );
}
