'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { tak } from './bunyi';
import { Lantai } from './lantai';

/** Sekat lipat: tiap foto satu panel berengsel. Panel yang di tengah terbentang, sisanya terlipat berselang-seling.
    Gulirannya bawaan peramban, jadi usapan dan kelembamannya wajar. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const jalur = useRef<HTMLDivElement>(null);
  const [besar, setBesar] = useState<number | null>(null);
  const [ke, setKe] = useState(0);
  const n = foto.length;

  useEffect(() => {
    const el = jalur.current;
    if (!el) return;
    const panel = [...el.querySelectorAll<HTMLElement>('li')];
    let bingkai = 0;
    const gambar = () => {
      bingkai = 0;
      const w = panel[0].offsetWidth;
      const langkah = (el.scrollWidth - el.clientWidth) / Math.max(1, n - 1);
      const f = n > 1 && langkah > 0 ? Math.max(0, Math.min(n - 1, el.scrollLeft / langkah)) : 0;
      /* Rangkai panel dari engsel ke engsel, lalu geser supaya panel yang dipilih berada di tengah. */
      let [x, z, tx, tz] = [0, 0, 0, 0];
      const letak = panel.map((_, i) => {
        const a = Math.min(1, Math.abs(i - f)) * 1.12 * (i % 2 ? -1 : 1);
        const l = { x, z, a };
        const [cx, cz] = [x + (Math.cos(a) * w) / 2, z - (Math.sin(a) * w) / 2];
        const bobot = Math.max(0, 1 - Math.abs(i - f));
        tx += cx * bobot; tz += cz * bobot;
        x += Math.cos(a) * w; z -= Math.sin(a) * w;
        return l;
      });
      panel.forEach((p, i) => {
        const l = letak[i];
        const jauh = Math.min(1, Math.abs(i - f));
        p.style.transform = `translate3d(${(l.x - tx).toFixed(1)}px,0,${(l.z - tz - jauh * 26).toFixed(1)}px) rotateY(${l.a.toFixed(3)}rad)`;
        p.style.setProperty('--redup', (jauh * 0.62).toFixed(2));
        p.style.visibility = Math.abs(i - f) > 3 ? 'hidden' : '';
      });
      setKe(Math.round(f));
    };
    const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(gambar); };
    const ro = new ResizeObserver(minta);
    ro.observe(el); el.addEventListener('scroll', minta, { passive: true });
    return () => { cancelAnimationFrame(bingkai); ro.disconnect(); el.removeEventListener('scroll', minta); };
  }, [n]);

  const pindah = (i: number) => {
    const el = jalur.current;
    if (!el) return;
    tak(i);
    el.scrollTo({ left: (((i % n) + n) % n) * ((el.scrollWidth - el.clientWidth) / Math.max(1, n - 1)), behavior: kurangiGerak() ? 'auto' : 'smooth' });
  };
  return (
    <>
      <Lantai pintu="sisik">
        <div ref={jalur} className="me-sekat tm-tanpa-ketuk" style={{ '--foto': n } as React.CSSProperties}>
          <ul>
            {foto.map((f, i) => (
              <li key={i}><button type="button" aria-label={`Perbesar: ${f.alt}`} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) pindah(i); }} onClick={() => { if (i === ke) setBesar(i); else pindah(i); }}><img src={f.src} alt="" loading="lazy" draggable={false} /></button></li>
            ))}
          </ul>
          <i aria-hidden="true" />
        </div>
        <p className="me-ket-foto" aria-live="polite">{foto[ke]?.ket || `Foto ${ke + 1} dari ${n}`}</p>
      </Lantai>
      {n > 1 ? <div className="ad-baris me-tengahkan"><button className="ad-tombol" type="button" onClick={() => pindah(ke - 1)}>Sebelumnya</button><button className="ad-tombol" type="button" onClick={() => pindah(ke + 1)}>Berikutnya</button></div> : null}
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
