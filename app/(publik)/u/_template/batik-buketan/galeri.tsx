'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { useAyun } from '../laris/ayun';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { JEPIT } from './aset';
import { petik } from './bunyi';

const BINGKAI = ['pink', 'toska', 'merah', 'biru'];

/** Satu foto dijepit di gawangan. Tertiup angin atau disentuh, ia terangkat lalu tenang lagi. */
function Jemuran({ f, i, buka }: { f: FotoGaleri; i: number; buka: () => void }) {
  const el = useRef<HTMLDivElement>(null);
  const { dorong } = useAyun(el, { kaku: 16, redam: 1.3, batas: 0.75 });
  useEffect(() => {
    const w = el.current;
    if (!w) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); setTimeout(() => dorong(i % 2 ? 1.9 : 1.5), (i % 2) * 220); } }, { rootMargin: '0px 0px -18% 0px' });
    io.observe(w);
    return () => io.disconnect();
  }, [dorong, i]);
  return (
    <li>
      <div ref={el} className={`bb-jemur bb-bingkai-${BINGKAI[(i + (i >> 1)) % 4]}`}>
        <button type="button" aria-label={`Perbesar: ${f.alt}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') dorong(0.9); }} onClick={() => { petik(i); buka(); }}><img src={f.src} alt="" loading="lazy" draggable={false} /></button>
        {f.ket ? <p>{f.ket}</p> : null}
      </div>
      {[0, 1].map((k) => <img key={k} className="bb-jepit" src={JEPIT.src} alt="" width={JEPIT.w} height={JEPIT.h} loading="lazy" draggable={false} />)}
    </li>
  );
}

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  const baris = Array.from({ length: Math.ceil(foto.length / 2) }, (_, i) => i * 2);
  return (
    <>
      <div className="bb-gawangan">
        {baris.map((b) => <ul key={b} className={foto.length - b === 1 ? 'bb-satu' : undefined}>{foto.slice(b, b + 2).map((f, i) => <Jemuran key={i} f={f} i={b + i} buka={() => setBesar(b + i)} />)}</ul>)}
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
