'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { useAyun } from '../laris/ayun';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { KAIT } from './aset';
import { petikan } from './bunyi';

const MIRING = [-2.6, 1.8, 2.4, -1.6, 1.2, -2];

/** Satu foto tergantung di kait kuningan. Didorong atau diketuk, ia berayun. */
function Gantungan({ f, i, buka }: { f: FotoGaleri; i: number; buka: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const { dorong } = useAyun(el, { kaku: 30, redam: 1.5, batas: 0.3 });
  useEffect(() => {
    const w = el.current;
    if (!w) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); dorong(i % 2 ? 0.75 : -0.75); } }, { rootMargin: '0px 0px -20% 0px' });
    io.observe(w);
    return () => io.disconnect();
  }, [dorong, i]);
  return (
    <li>
      <img className="db-kait" src={KAIT.src} alt="" width={KAIT.w} height={KAIT.h} loading="lazy" draggable={false} />
      <div ref={el} className="db-gantung" style={{ '--miring': `${MIRING[i % MIRING.length]}deg` } as CSSProperties}>
        <svg viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M8 24L50 1l42 23" fill="none" stroke="#e8c884" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /></svg>
        <button type="button" aria-label={`Perbesar: ${f.alt}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') dorong(e.movementX > 0 ? -0.35 : 0.35); }} onClick={() => { petikan(i); buka(); }}><img src={f.src} alt="" loading="lazy" draggable={false} /></button>
        {f.ket ? <p>{f.ket}</p> : null}
      </div>
    </li>
  );
}

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className={`db-galeri${foto.length === 1 ? ' db-satu' : ''}`}>{foto.map((f, i) => <Gantungan key={i} f={f} i={i} buka={() => setBesar(i)} />)}</ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
