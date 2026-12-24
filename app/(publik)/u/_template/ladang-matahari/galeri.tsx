'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { DAISY, KOSMOS, MATAHARI } from './aset';
import { suara } from './bunyi';

const JEPIT = [MATAHARI, DAISY, KOSMOS];

/** Foto dijemur di tali bunga: digeser ke samping, semua foto terayun mengikuti laju geserannya. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const tali = useRef<HTMLUListElement>(null);
  const [besar, setBesar] = useState<number | null>(null);

  useEffect(() => {
    const u = tali.current;
    if (!u || kurangiGerak()) return;
    let [x, sudut, laju, lalu, bingkai] = [u.scrollLeft, 0, 0, 0, 0];
    const langkah = (kini: number) => {
      const dt = Math.min(0.033, (kini - lalu) / 1000);
      lalu = kini;
      const v = (u.scrollLeft - x) / Math.max(0.008, dt);
      x = u.scrollLeft;
      laju += (Math.max(-15, Math.min(15, v * 0.016)) * 60 - sudut * 60 - laju * 3.2) * dt;
      sudut += laju * dt;
      u.style.setProperty('--ayun', `${sudut.toFixed(2)}deg`);
      bingkai = Math.abs(sudut) + Math.abs(laju) + Math.abs(v) > 0.4 ? requestAnimationFrame(langkah) : 0;
    };
    const saat = () => { if (!bingkai) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } };
    u.addEventListener('scroll', saat, { passive: true });
    return () => { cancelAnimationFrame(bingkai); u.removeEventListener('scroll', saat); };
  }, []);
  const geser = (n: number) => { const u = tali.current; if (u) { u.scrollBy({ left: n * u.clientWidth * 0.7, behavior: kurangiGerak() ? 'auto' : 'smooth' }); suara.desir(700); } };

  return (
    <>
      <ul ref={tali} className="lm-tali">
        {foto.map((f, i) => (
          <li key={i}>
            <svg viewBox="0 0 280 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4Q140 46 280 4" fill="none" stroke="#8a5a2b" strokeWidth="3" vectorEffect="non-scaling-stroke" /></svg>
            <button type="button" onClick={() => setBesar(i)} aria-label={`Perbesar: ${f.alt}`}>
              <img className="lm-jepit" src={JEPIT[i % 3].src} alt="" loading="lazy" draggable={false} />
              <img src={f.src} alt={f.ket ? '' : f.alt} loading="lazy" draggable={false} />
              {f.ket ? <span>{f.ket}</span> : null}
            </button>
          </li>
        ))}
      </ul>
      {foto.length > 1 ? <div className="ad-baris"><button className="ad-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button><button className="ad-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button></div> : null}
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
