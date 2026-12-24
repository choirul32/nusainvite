'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { BONEKA } from './aset';
import { useHadiah } from './hadiah';
import { Kembang } from './kembang';

/** Malam puncak: kembang api bersusun saat penutup terlihat. Tiap ketukan meluncurkan satu lagi. */
export function Puncak() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = kanvas.current;
    const bagian = el?.closest('.ad-bagian');
    if (!el || !bagian || kurangiGerak()) return;
    const m = new Kembang(el);
    let mulai = 0;
    const saat = (e: Event) => {
      if ((e.target as Element).closest('a,button')) return;
      const r = el.getBoundingClientRect();
      const p = e as MouseEvent;
      m.luncur(p.clientX - r.left, p.clientY - r.top);
    };
    bagian.addEventListener('click', saat);
    const rutin = setInterval(() => {
      if (!m.tampak) { mulai = 0; return; }
      mulai++;
      /* Pembukaan ramai, lalu sesekali. */
      if (mulai < 12 || mulai % 5 === 0) m.acak(mulai % 3 !== 0, 0.07, 0.2);
    }, 620);
    return () => { bagian.removeEventListener('click', saat); clearInterval(rutin); m.lepas(); };
  }, []);
  return <canvas ref={kanvas} className="pm-kanvas" aria-hidden="true" />;
}

/** Boneka yang dimenangkan tamu ikut mengantar pulang. */
export function BonekaKita() {
  const i = useHadiah();
  if (i === null) return null;
  const { nama, g } = BONEKA[i];
  return <p className="pm-pulang"><img src={g.src} alt="" width={g.w} height={g.h} draggable={false} /><span>{nama} pilihan Anda ikut mengantar pulang.</span></p>;
}
