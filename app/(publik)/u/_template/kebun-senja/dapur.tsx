'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { ADONAN, OVEN, ROTI, SEMBUR } from './aset';
import { api, ding, genjreng, letik } from './bunyi';
import Jamuan from './jamuan';

/* Dapur kebun: roti dipanggang di oven bata, lalu ikut ditata di meja jamuan. Mejanya bisa ditata lebih
   dulu; rotinya menyusul kapan pun matang. */
export type Bakar = 'adonan' | 'panggang' | 'matang' | 'angkat';
const KATA: Record<Bakar, string> = {
  adonan: 'Adonannya sudah mengembang. Tinggal dipanggang.', panggang: 'Sebentar, keraknya sedang jadi.',
  matang: 'Rotinya matang.', angkat: 'Rotinya siap dibawa ke meja di bawah ini.',
};

export default function Dapur() {
  const [bakar, setBakar] = useState<Bakar>('adonan');
  const oven = useRef<HTMLDivElement>(null);
  const jam = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => { const j = jam.current; return () => j.forEach(clearTimeout); }, []);

  const panggang = () => {
    if (bakar !== 'adonan') return;
    setBakar('panggang'); api(); getar(10);
    const lama = kurangiGerak() ? 0 : 3400;
    if (lama) for (let i = 1; i < 7; i++) jam.current.push(setTimeout(letik, i * 460));
    jam.current.push(setTimeout(() => { setBakar('matang'); ding(4); getar([10, 40, 10]); }, lama));
  };
  const angkat = () => { setBakar('angkat'); genjreng(2); sembur(oven.current, SEMBUR, { x: 50, y: 60, n: 12, jauh: 130 }); };

  return (
    <>
      <div ref={oven} className={`kb-oven kb-o-${bakar} tm-tanpa-ketuk`}>
        <div className="kb-mulut" aria-hidden="true">
          <i className="kb-bara" />
          {[0, 1, 2, 3, 4, 5].map((i) => <i key={i} className="kb-lidah" style={{ '--i': i } as CSSProperties} />)}
          {bakar === 'angkat' ? null : <span><img src={ADONAN.src} alt="" width={ADONAN.w} height={ADONAN.h} loading="lazy" draggable={false} /><img src={ROTI.src} alt="" width={ROTI.w} height={ROTI.h} loading="lazy" draggable={false} /></span>}
        </div>
        <img src={OVEN.src} alt="" width={OVEN.w} height={OVEN.h} loading="lazy" draggable={false} />
        <span className="kb-asap" aria-hidden="true">{[0, 1, 2, 3].map((i) => <i key={i} style={{ '--i': i } as CSSProperties} />)}</span>
      </div>
      <p className="kb-ket" role="status">{KATA[bakar]}</p>
      <div className="ad-baris kb-tengahkan">
        {bakar === 'matang'
          ? <button className="ad-tombol ad-utama" type="button" onClick={angkat}>Angkat rotinya</button>
          : <button className="ad-tombol ad-utama" type="button" disabled={bakar !== 'adonan'} onClick={panggang}>{bakar === 'angkat' ? 'Sudah diangkat' : bakar === 'panggang' ? 'Sedang dipanggang' : 'Panggang rotinya'}</button>}
      </div>
      <Jamuan roti={bakar === 'angkat'} />
    </>
  );
}
