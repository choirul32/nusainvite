'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { KUNCUP, TERATAI } from './aset';
import { tetes } from './bunyi';

/** Foto mengapung berderet di telaga; digeser ke samping, foto berikutnya hanyut ke tengah. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const arus = useRef<HTMLUListElement>(null);
  const [ke, setKe] = useState(0);
  const [besar, setBesar] = useState<number | null>(null);
  useEffect(() => {
    const u = arus.current;
    if (!u) return;
    const io = new IntersectionObserver((d) => { for (const e of d) if (e.isIntersecting) { const i = [...u.children].indexOf(e.target); setKe((l) => { if (l !== i) tetes(i * 2); return i; }); } }, { root: u, threshold: 0.7 });
    [...u.children].forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);
  const geser = (n: number) => {
    const u = arus.current;
    const el = u?.children[(ke + n + foto.length) % foto.length] as HTMLElement | undefined;
    if (u && el) u.scrollTo({ left: el.offsetLeft - (u.clientWidth - el.clientWidth) / 2, behavior: kurangiGerak() ? 'auto' : 'smooth' });
  };
  return (
    <>
      <ul ref={arus} className="tt-arus">
        {foto.map((f, i) => (
          <li key={i} className={i === ke ? 'tt-dekat' : ''}>
            <button type="button" onClick={() => (i === ke ? setBesar(i) : geser(i - ke))} aria-label={i === ke ? `Perbesar: ${f.alt}` : `Bawa foto ${i + 1} ke tengah`}>
              <img src={f.src} alt={f.alt} loading="lazy" draggable={false} />
              <img className="tt-hias" src={TERATAI.src} alt="" loading="lazy" draggable={false} /><img className="tt-hias" src={KUNCUP.src} alt="" loading="lazy" draggable={false} />
            </button>
            <img className="tt-pantul" src={f.src} alt="" loading="lazy" draggable={false} aria-hidden="true" />
          </li>
        ))}
      </ul>
      <p className="tm-ket" aria-live="polite">{foto[ke].ket || `Foto ${ke + 1} dari ${foto.length}`}</p>
      {foto.length > 1 ? <div className="ad-baris"><button className="ad-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button><button className="ad-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button></div> : null}
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
