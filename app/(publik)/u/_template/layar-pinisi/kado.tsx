'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { BOSARA, KELOPAK, TUDUNG } from './aset';
import { bunyiHadir } from './bunyi';

/** Tudung bosara terangkat dan bunga tersembur: sekali saat terlihat, lagi tiap kali tamu menyalin. */
export default function Kado({ d }: { d: DataKado }) {
  const kotak = useRef<HTMLDivElement>(null);
  const bunga = useRef<KendaliHujan>(null);
  const sembur = (n: number) => bunga.current?.ledak((kotak.current?.clientWidth ?? 300) / 2, 196, n, 330, -Math.PI / 2);
  useEffect(() => {
    if (!kotak.current) return;
    let jeda: ReturnType<typeof setTimeout> | undefined;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); jeda = setTimeout(() => sembur(26), 900); } }, { threshold: 0.7 });
    io.observe(kotak.current);
    return () => { io.disconnect(); clearTimeout(jeda); };
  }, []);
  return (
    <>
      <div ref={kotak} className="pn-bosara" aria-hidden="true">
        <img src={BOSARA.src} alt="" width={BOSARA.w} height={BOSARA.h} loading="lazy" draggable={false} />
        <HujanBunga ref={bunga} butir={KELOPAK} jumlah={0} turun={[90, 140]} mulai="manual" />
        <img className="pn-tudung" src={TUDUNG.src} alt="" width={TUDUNG.w} height={TUDUNG.h} loading="lazy" draggable={false} />
      </div>
      <KadoDasar d={d} saatSalin={() => { sembur(30); bunyiHadir(); }} />
    </>
  );
}
