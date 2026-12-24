'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type CSSProperties } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { BARIS, BATANG, KUPU, MATAHARI } from './aset';

/** Langit, matahari, dan barisan bunga di panggung. Setelah taman terbuka, kepala bunganya menoleh ke jari. */
export default function Barisan() {
  const kotak = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = kotak.current;
    if (!el || kurangiGerak()) return;
    let bingkai = 0;
    const saat = (e: PointerEvent) => {
      if (bingkai) return;
      bingkai = requestAnimationFrame(() => {
        bingkai = 0;
        const r = el.getBoundingClientRect();
        if (r.bottom < 0) return;
        el.querySelectorAll<HTMLElement>('.lm-tangkai').forEach((t, i) => {
          const dx = (e.clientX - r.left) / r.width - BARIS[i].x / 100;
          const dy = (e.clientY - r.top) / r.height - (1 - BARIS[i].t / 100);
          t.style.setProperty('--toleh', `${Math.max(-26, Math.min(26, dx * 46)).toFixed(1)}deg`);
          t.style.setProperty('--dx', `${Math.max(-9, Math.min(9, dx * 16)).toFixed(1)}px`);
          t.style.setProperty('--dy', `${Math.max(-7, Math.min(9, dy * 14)).toFixed(1)}px`);
        });
      });
    };
    window.addEventListener('pointermove', saat, { passive: true });
    window.addEventListener('pointerdown', saat, { passive: true });
    return () => { cancelAnimationFrame(bingkai); window.removeEventListener('pointermove', saat); window.removeEventListener('pointerdown', saat); };
  }, []);
  return (
    <div ref={kotak} className="lm-ladang" aria-hidden="true">
      <div className="lm-langit"><i className="lm-surya" /></div>
      <i className="lm-senja" />
      {BARIS.map((b) => (
        <div key={b.i} className="lm-tangkai" style={{ left: `${b.x}%`, height: `${b.t}svh`, '--u': `${b.u}svh`, '--i': b.i, '--sisi': b.i % 2 ? 1 : -1 } as CSSProperties}>
          <img src={BATANG.src} alt="" draggable={false} /><i><img src={MATAHARI.src} alt="" draggable={false} /></i>
        </div>
      ))}
      {KUPU.slice(0, 3).map((k, i) => <i key={k.src} className={`lm-kupu lm-kupu-${i + 1}`}><img src={k.src} alt="" draggable={false} /></i>)}
    </div>
  );
}
