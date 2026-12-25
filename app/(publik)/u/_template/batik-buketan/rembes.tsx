'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import type { Gambar } from '../adat/rumpun';
import { tetes } from './bunyi';

/** Gambar kecil yang mula-mula hanya garis malam, lalu warnanya meresap saat terlihat. */
export default function Rembes({ malam, warna, ke = 0 }: { malam: Gambar; warna: Gambar; ke?: number }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); x.setAttribute('data-celup', ''); tetes(ke); } }, { rootMargin: '0px 0px -30% 0px' });
    io.observe(x);
    return () => io.disconnect();
  }, [ke]);
  return (
    <div ref={el} className="bb-rembes" aria-hidden="true">
      <img src={malam.src} alt="" width={malam.w} height={malam.h} loading="lazy" draggable={false} />
      <div><img src={warna.src} alt="" width={warna.w} height={warna.h} loading="lazy" draggable={false} /></div>
    </div>
  );
}
