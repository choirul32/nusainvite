'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type CSSProperties } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { LATAR_CAHAYA, RASIO, type KodeLembar } from './aset';
import { pasangJendela } from './jendela';

/** Selembar spesimen sebagai latar satu bagian. Gambarnya baru diunduh saat hampir terlihat. */
export default function Lembaran({ kode }: { kode: KodeLembar }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); x.setAttribute('data-dekat', ''); } }, { rootMargin: '110% 0px' });
    io.observe(x);
    const lepas = kurangiGerak() ? () => {} : pasangJendela(x);
    return () => { io.disconnect(); lepas(); };
  }, []);
  return <div ref={el} className="hb-lembaran" aria-hidden="true" style={{ '--n': `url(/herbarium/n-${kode}.webp)`, '--c': `url(/herbarium/c-${kode}.webp)`, '--r': RASIO[kode] } as CSSProperties}><div className="hb-sinar"><i className="hb-terang" /></div></div>;
}

/** Cahaya yang sama untuk lembar sampul. */
export function CahayaSampul() {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => (el.current && !kurangiGerak() ? pasangJendela(el.current) : undefined), []);
  return <div ref={el} className="hb-lembaran hb-latar-cahaya" aria-hidden="true"><div className="hb-sinar"><div className="hb-terang"><img src={LATAR_CAHAYA.src} alt="" width={LATAR_CAHAYA.w} height={LATAR_CAHAYA.h} draggable={false} /></div></div></div>;
}
