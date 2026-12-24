'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { DAUN, KUNCUP, MENGAPUNG, PUTIH, TERATAI } from './aset';
import { suara } from './bunyi';

/* Pembuka: air diusap, riaknya merambat dan membuka teratai di sekitarnya. Setelah semuanya mekar, kabut
   terangkat. Air dan koinya sendiri ada di telaga.tsx (panggung). */
const RAMBAT = 260;
const CUKUP = 8;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const k = useRef({ mekar: new Set<number>(), jam: [] as ReturnType<typeof setTimeout>[], x: -99, y: -99, sentuh: false, lagu: false, usai: false });
  useEffect(() => { const b = k.current; return () => { b.jam.forEach(clearTimeout); }; }, []);

  const mekarkan = useCallback((i: number) => {
    const b = k.current;
    const buka = (j: number) => {
      if (b.mekar.has(j)) return false;
      b.mekar.add(j);
      kotak.current?.querySelector(`[data-t="${j}"]`)?.classList.add('tt-mekar');
      suara.langkah(b.mekar.size); getar(8);
      return true;
    };
    if (!buka(i)) return;
    /* Sisanya mekar sendiri, supaya kuncup di pinggir layar tidak menahan tamu. */
    if (b.mekar.size >= CUKUP && !b.usai) {
      b.usai = true;
      const sisa = MENGAPUNG.map((_, j) => j).filter((j) => !b.mekar.has(j));
      sisa.forEach((j, n) => b.jam.push(setTimeout(() => buka(j), 140 * (n + 1))));
      b.jam.push(setTimeout(() => { b.lagu = suara.laguBuka(); mulai(); }, 520 + 140 * sisa.length));
    }
  }, [mulai]);

  /** Riak dari satu titik (px) membuka teratai yang dilewatinya. */
  const riak = useCallback((x: number, y: number) => {
    const r = kotak.current;
    if (!r) return;
    MENGAPUNG.forEach((t, i) => {
      const jarak = Math.hypot((t.x / 100) * r.clientWidth - x, ((t.y / 100) * r.clientHeight - y) * 1.6);
      if (jarak < Math.max(84, r.clientWidth * 0.15)) k.current.jam.push(setTimeout(() => mekarkan(i), (jarak / RAMBAT) * 1000));
    });
  }, [mekarkan]);

  const usap = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - r.left, e.clientY - r.top];
    if (Math.hypot(x - k.current.x, y - k.current.y) < 30) return;
    Object.assign(k.current, { x, y });
    riak(x, y);
  };
  const sendiri = () => MENGAPUNG.forEach((_, i) => k.current.jam.push(setTimeout(() => mekarkan(i), 130 * i)));

  return (
    <div ref={kotak} className="tm-pintu tt-pintu" onPointerDown={(e) => { if ((e.target as Element).closest('button')) return; k.current.sentuh = true; usap(e); }} onPointerMove={(e) => { if (k.current.sentuh || e.pointerType === 'mouse') usap(e); }} onPointerUp={() => { const b = k.current; b.sentuh = false; if (b.usai && !b.lagu) setTimeout(() => { b.lagu = suara.laguBuka(); }, 0); }}>
      {MENGAPUNG.map((t, i) => (
        <i key={i} data-t={i} className="tt-apung" style={{ left: `${t.x}%`, top: `${t.y}%`, width: t.u * 1.35, '--fase': `${-i * 0.7}s`, '--ke': t.x < 50 ? -1 : 1 } as CSSProperties}>
          <img src={DAUN.src} alt="" draggable={false} /><img src={KUNCUP.src} alt="" draggable={false} /><img src={(t.putih ? PUTIH : TERATAI).src} alt="" draggable={false} />
        </i>
      ))}
      <div className="tm-sapa tt-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>Usap airnya. Riaknya membuka teratai.</p>
        <button className="ad-tombol" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Mekarkan semuanya</button>
      </div>
    </div>
  );
}
