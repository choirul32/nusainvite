'use client';
/* eslint-disable @next/next/no-img-element */

import { useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import KetukTumbuh from '../taman/ketuk';
import { BELING, BUNGA, DAUN, IRIS, KUPU, MERAH, RANTING, WALET } from './aset';
import { tak } from './bunyi';

const SEMUA = BUNGA.map((b) => b.src);
/** Tempat kosong yang diketuk menumbuhkan bunga porselen kecil. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={DAUN.src} kelopak={BELING[4].src} bunyi={tak} />;

const BENDA = { walet: WALET, kupu: KUPU, iris: IRIS, merah: MERAH, ranting: RANTING };
/** Hiasan porselen di tepi bagian. Diketuk, ia berputar seperti gantungan yang disentil. */
export function Hiasan({ apa, kelas = '' }: { apa: keyof typeof BENDA; kelas?: string }) {
  const el = useRef<HTMLImageElement>(null);
  const g = BENDA[apa];
  const sentil = () => {
    tak(2);
    if (kurangiGerak()) return;
    el.current?.animate([{ transform: 'perspective(500px) rotateY(0)' }, { transform: 'perspective(500px) rotateY(540deg) scale(1.1)', offset: 0.6 }, { transform: 'perspective(500px) rotateY(720deg)' }], { duration: 1400, easing: 'cubic-bezier(.2,.8,.3,1)' });
  };
  return <button type="button" tabIndex={-1} aria-hidden="true" className={`re-hiasan ${kelas}`} onClick={sentil}><img ref={el} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></button>;
}
