'use client';

import { useEffect, useRef } from 'react';
import { usePembuka } from '../adat/akar';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import { KELOPAK, SAWER } from './aset';
import { bunyiKoin } from './bunyi';

/* Saat payung mekar: bunga tersembur dari tengah payung, lalu sawer jatuh dari atas. Sesudahnya
   hanya kelopak yang turun pelan. */
export default function Sembur() {
  const { fase, singkat } = usePembuka();
  const kelopak = useRef<KendaliHujan>(null);
  const sawer = useRef<KendaliHujan>(null);

  useEffect(() => {
    if (fase !== 'main') return;
    const [l, t] = [window.innerWidth, window.innerHeight];
    kelopak.current?.ledak(l / 2, t * 0.38, singkat ? 20 : 54, 420);
    if (singkat) return;
    const jam = Array.from({ length: 11 }, (_, i) => setTimeout(() => {
      for (let n = 0; n < 4; n++) sawer.current?.ledak(Math.random() * l, -30, 1, 60, Math.PI / 2);
      bunyiKoin();
    }, 650 + i * 190));
    return () => jam.forEach(clearTimeout);
  }, [fase, singkat]);

  return (
    <>
      <HujanBunga ref={kelopak} butir={KELOPAK} jumlah={13} turun={[34, 66]} angin={8} mulai="main" />
      <HujanBunga ref={sawer} butir={SAWER} jumlah={0} turun={[190, 270]} mulai="manual" />
    </>
  );
}
