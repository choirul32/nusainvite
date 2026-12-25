'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import type { Gambar } from '../adat/rumpun';
import { petikan } from './bunyi';

/** Gambar dari kelopak yang mula-mula biasa, lalu cahaya menyapunya dari samping saat terlihat. */
export default function Nyala({ biasa, cahaya, ke = 0 }: { biasa: Gambar; cahaya: Gambar; ke?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); x.setAttribute('data-nyala', ''); petikan(ke); } }, { rootMargin: '0px 0px -32% 0px' });
    io.observe(x);
    return () => io.disconnect();
  }, [ke]);
  return (
    <div ref={el} className="hb-gambar" aria-hidden="true">
      <img src={biasa.src} alt="" width={biasa.w} height={biasa.h} loading="lazy" draggable={false} />
      <div><img src={cahaya.src} alt="" width={cahaya.w} height={cahaya.h} loading="lazy" draggable={false} /></div>
    </div>
  );
}
