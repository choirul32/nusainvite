'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { KodeKain } from './aset';
import { pasangKain } from './celup';

/** Kain di belakang satu bagian: garis malam di mori, lalu warnanya meresap turun. `sore` = tata warna kedua yang
    bertemu serong, seperti kain yang bisa dipakai dari dua sisi. */
export default function Kain({ kode, sore }: { kode: KodeKain; sore?: KodeKain }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const bagian = el.closest('.bb-ruang');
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
  const v = { '--g': `var(--g-${kode})`, '--k': `var(--k-${kode})`, '--g2': `var(--g-${sore ?? kode})`, '--k2': `var(--k-${sore ?? kode})`, '--pekat': `var(--p-${kode})` } as CSSProperties;
  return (
    <div ref={ref} className="bb-kain" aria-hidden="true" style={v}>
      {sore ? <i className="bb-serong" /> : null}
      <div className="bb-celup"><div className="bb-warna">{sore ? <i className="bb-serong" /> : null}</div></div>
      <i className="bb-basah" />
    </div>
  );
}
