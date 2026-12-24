'use client';

import { useCallback, useEffect, useRef, type PointerEvent, type RefObject } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';

/* Benda tergantung (lentera, lampu, papan) yang bisa ditarik atau didorong lalu berayun dan tenang sendiri.
   Titik gantungnya di tengah atas elemen; sudutnya ditulis ke `--ayun`. Diam = tidak ada bingkai yang dihitung. */

export function useAyun(ref: RefObject<HTMLElement | null>, { kaku = 22, redam = 0.85, batas = 0.5 } = {}) {
  const m = useRef({ a: 0, v: 0, tuju: null as number | null, bingkai: 0, lalu: 0 });
  const jalan = useCallback(() => {
    const q = m.current;
    if (q.bingkai || kurangiGerak()) return;
    q.lalu = performance.now();
    const langkah = (kini: number) => {
      const dt = Math.min(0.033, (kini - q.lalu) / 1000);
      q.lalu = kini;
      if (q.tuju === null) q.v += (-q.a * kaku - q.v * redam) * dt;
      else q.v += ((q.tuju - q.a) * 190 - q.v * 22) * dt;
      q.a = Math.max(-batas, Math.min(batas, q.a + q.v * dt));
      ref.current?.style.setProperty('--ayun', `${q.a.toFixed(4)}rad`);
      q.bingkai = q.tuju !== null || Math.abs(q.a) > 0.002 || Math.abs(q.v) > 0.01 ? requestAnimationFrame(langkah) : 0;
    };
    q.bingkai = requestAnimationFrame(langkah);
  }, [ref, kaku, redam, batas]);
  useEffect(() => { const q = m.current; return () => { cancelAnimationFrame(q.bingkai); q.bingkai = 0; }; }, []);

  const dorong = useCallback((v: number) => { m.current.v += v; jalan(); }, [jalan]);
  const arah = (e: PointerEvent<HTMLElement>) => { const r = ref.current?.getBoundingClientRect(); return r ? Math.max(-batas, Math.min(batas, -Math.atan2(e.clientX - (r.left + r.width / 2), Math.max(60, e.clientY - r.top)))) : 0; };
  const jari = {
    onPointerDown: (e: PointerEvent<HTMLElement>) => { e.currentTarget.setPointerCapture(e.pointerId); m.current.tuju = m.current.a; jalan(); },
    onPointerMove: (e: PointerEvent<HTMLElement>) => { if (m.current.tuju !== null) m.current.tuju = arah(e); },
    onPointerUp: () => { m.current.tuju = null; },
    onPointerCancel: () => { m.current.tuju = null; },
  };
  return { dorong, jari };
}
