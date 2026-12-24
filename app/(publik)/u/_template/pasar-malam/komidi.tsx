'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type ReactNode } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { ALAS, ATAP, KUDA } from './aset';
import { ringkik, suara } from './bunyi';
import Kejar from './kejar';

const N = 6;

/** Komidi putar dengan potret mempelai di porosnya. Kuda mengelilingi potret; diketuk, putarannya melaju. */
export default function Komidi({ nama, balik = false, children }: { nama: string; balik?: boolean; children: ReactNode }) {
  const kotak = useRef<HTMLDivElement>(null);
  const laju = useRef(0.42);
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    const kuda = [...el.querySelectorAll<HTMLElement>('.pm-kuda')];
    const diam = kurangiGerak();
    let [bingkai, lalu, sudut, l] = [0, 0, balik ? 0.5 : 0, el.clientWidth];
    const gambar = () => kuda.forEach((k, i) => {
      const a = sudut + (i / N) * 6.283;
      const [x, z] = [Math.sin(a), Math.cos(a)];
      const s = 0.72 + 0.14 * (z + 1);
      const naik = Math.sin(sudut * 3 + i * 2.1) * l * 0.022;
      k.style.transform = `translate3d(${x * l * 0.39}px,${z * l * 0.035 + naik}px,0) scale(${s * Math.max(-1, Math.min(1, z * 5 || 0.01))},${s})`;
      /* Tiang kuda depan memudar saat melintas di depan wajah. */
      k.style.setProperty('--tiang', String(z > 0 ? Math.max(0, Math.min(1, (Math.abs(x) - 0.66) * 9)) : 1));
      k.style.zIndex = z > 0 ? '5' : '1';
      k.style.opacity = z > 0 ? '1' : '.82';
    });
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000);
      lalu = kini;
      laju.current += (0.42 - laju.current) * (1 - Math.exp(-dt * 0.55));
      sudut += laju.current * dt;
      gambar();
      bingkai = requestAnimationFrame(langkah);
    };
    const io = new IntersectionObserver((e) => {
      cancelAnimationFrame(bingkai); bingkai = 0;
      if (e[e.length - 1].isIntersecting && !diam) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); }
    });
    const ro = new ResizeObserver(() => { l = el.clientWidth; gambar(); });
    io.observe(el); ro.observe(el);
    return () => { cancelAnimationFrame(bingkai); io.disconnect(); ro.disconnect(); };
  }, [balik]);
  const pacu = (n: number) => { laju.current = Math.min(5.2, laju.current + n); ringkik(); getar(12); };
  return (
    <div ref={kotak} className="pm-komidi">
      <img className="pm-alas" src={ALAS.src} alt="" width={ALAS.w} height={ALAS.h} loading="lazy" draggable={false} />
      <button className="pm-poros" type="button" aria-label={`Percepat komidi putar ${nama}`} onClick={() => { pacu(2.6); suara.mekar(); }}>
        <span>{children}</span><Kejar bulat jarak={11} />
      </button>
      {Array.from({ length: N }, (_, i) => <i key={i} className="pm-kuda" aria-hidden="true" onClick={() => pacu(3.4)}><img src={KUDA[i % 3].src} alt="" width={KUDA[i % 3].w} height={KUDA[i % 3].h} loading="lazy" draggable={false} /></i>)}
      <img className="pm-atap" src={ATAP.src} alt="" width={ATAP.w} height={ATAP.h} loading="lazy" draggable={false} />
    </div>
  );
}
