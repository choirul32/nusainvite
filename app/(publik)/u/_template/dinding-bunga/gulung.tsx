'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { gulung } from './bunyi';
import type { Kode } from './motif';

/** Kertas dinding yang menutupi `children`, lalu tergulung sendiri saat terlihat. Tanpa JS atau gerak dikurangi: sudah
    tergulung sejak awal, jadi isinya selalu terbaca. */
export default function Gulung({ kode, arah = 'atas', children }: { kode: Kode; arah?: 'atas' | 'kiri' | 'kanan'; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = el.current;
    if (!w || kurangiGerak()) return;
    w.setAttribute('data-gulung', 'tutup');
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); w.setAttribute('data-gulung', 'buka'); gulung(); getar(6); } }, { rootMargin: '0px 0px -30% 0px' });
    io.observe(w);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={el} className={`db-gulung db-ke-${arah}`} style={{ '--motif': `var(--d-${kode})` } as CSSProperties}>
      {children}
      <div className="db-kain" aria-hidden="true"><i /></div>
      <div className="db-rel" aria-hidden="true"><i /></div>
    </div>
  );
}
