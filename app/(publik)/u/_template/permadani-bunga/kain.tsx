'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { KodeKain } from './aset';
import { pasangKain } from './laju';

/** Kain di belakang satu bagian: mula-mula hanya benang lungsin, lalu ditenun turun. */
export default function Kain({ kode }: { kode: KodeKain }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bagian = el.closest('.pb-ruang');
    let lepas = () => {};
    /* Kain baru diunduh saat bagiannya hampir terlihat. */
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect(); bagian?.setAttribute('data-dekat', '');
      if (kurangiGerak()) el.setAttribute('data-usai', ''); else lepas = pasangKain(el);
    }, { rootMargin: '70% 0px' });
    io.observe(el);
    return () => { io.disconnect(); lepas(); };
  }, []);
  return (
    <div ref={ref} className="pb-kain" aria-hidden="true" style={{ '--k': `var(--k-${kode})` } as CSSProperties}>
      <div className="pb-tenun"><div className="pb-warna"><div className="pb-lipit"><i /></div></div></div>
      <i className="pb-ujung" /><i className="pb-teropong" />
    </div>
  );
}
