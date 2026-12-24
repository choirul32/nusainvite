'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import KetukTumbuh from '../taman/ketuk';
import { BANGAU, BUNGA, BURUNG, HATI, KIPAS, KUPU, LIPATAN, PERAHU, SERPIH } from './aset';
import { kertas, tetes } from './bunyi';

const SEMUA = LIPATAN.map((b) => b.src);
const bunyi = (i: number) => tetes(i % 6);
/** Tempat kosong yang diketuk melipat satu kertas kecil. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={KIPAS.src} kelopak={SERPIH[0].src} bunyi={bunyi} />;

const BENDA = { bangau: BANGAU, kupu: KUPU, perahu: PERAHU, bunga: BUNGA, hati: HATI, burung: BURUNG };
/** Lipatan kertas di tepi bagian. Diketuk, ia terbang sebentar lalu kembali. */
export function Lipatan({ apa, kelas = '' }: { apa: keyof typeof BENDA; kelas?: string }) {
  const el = useRef<HTMLImageElement>(null);
  const g = BENDA[apa];
  const terbang = () => {
    kertas(); tetes(2);
    if (kurangiGerak()) return;
    el.current?.animate([
      { transform: 'none' }, { transform: 'translate(-14px,-46px) rotate(-16deg) scale(1.12,.82)', offset: 0.25 }, { transform: 'translate(26px,-84px) rotate(14deg) scale(1.05,1.08)', offset: 0.55 },
      { transform: 'translate(10px,-30px) rotate(-7deg) scale(1.08,.9)', offset: 0.8 }, { transform: 'none' },
    ], { duration: 1500, easing: 'ease-in-out' });
  };
  return <button type="button" tabIndex={-1} aria-hidden="true" className={`tp-lipatan ${kelas}`} onClick={terbang}><img ref={el} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></button>;
}
