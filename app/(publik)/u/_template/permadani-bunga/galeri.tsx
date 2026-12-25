'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { useAyun } from '../laris/ayun';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { petik } from './bunyi';
import Tenunan from './tenunan';

const BINGKAI = ['mustar', 'lumut', 'malam', 'merah'];

/** Satu foto = permadani kecil di balok kayu: ditenun saat terlihat, berayun saat disentuh. */
function Gantungan({ f, i, buka }: { f: FotoGaleri; i: number; buka: () => void }) {
  const el = useRef<HTMLLIElement>(null);
  const { dorong } = useAyun(el, { kaku: 18, redam: 1.2, batas: 0.2 });
  useEffect(() => {
    const w = el.current;
    if (!w) return;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); dorong(i % 2 ? -0.32 : 0.32); } }, { rootMargin: '0px 0px -18% 0px' });
    io.observe(w);
    return () => io.disconnect();
  }, [dorong, i]);
  return (
    <li ref={el}>
      <button type="button" className={`pb-gantung pb-b-${BINGKAI[i % 4]}`} aria-label={`Perbesar: ${f.alt}`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') dorong(0.18); }} onClick={() => { petik(i); buka(); }}>
        <Tenunan ke={i}><img src={f.src} alt="" loading="lazy" draggable={false} /></Tenunan>
      </button>
      {f.ket ? <p>{f.ket}</p> : null}
    </li>
  );
}

export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const [besar, setBesar] = useState<number | null>(null);
  return (
    <>
      <ul className={`pb-galeri${foto.length === 1 ? ' pb-satu' : ''}`}>{foto.map((f, i) => <Gantungan key={i} f={f} i={i} buka={() => setBesar(i)} />)}</ul>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
