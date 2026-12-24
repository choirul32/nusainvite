'use client';

import { useEffect, useRef } from 'react';
import { usePembuka } from '../adat/akar';
import { kurangiGerak } from '../popup-jawa/gerak';
import { Kunang } from './kunang';

/** Kunang-kunang di sampul: melayang di belakang mempelai (wajahnya tidak tertutup) dan mendatangi jari. */
export default function Malam() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const { fase } = usePembuka();
  const jalan = fase !== 'diam';
  useEffect(() => {
    const el = kanvas.current;
    if (!el || !jalan || kurangiGerak()) return;
    const m = new Kunang(el, { n: 26, atas: 0.06, bawah: 0.86 });
    const sentuh = (e: PointerEvent) => { const r = el.getBoundingClientRect(); if (e.clientY < r.bottom) m.jari = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
    window.addEventListener('pointermove', sentuh, { passive: true });
    window.addEventListener('pointerdown', sentuh, { passive: true });
    return () => { m.lepas(); window.removeEventListener('pointermove', sentuh); window.removeEventListener('pointerdown', sentuh); };
  }, [jalan]);
  return <canvas ref={kanvas} className="tw-kunang" aria-hidden="true" />;
}
