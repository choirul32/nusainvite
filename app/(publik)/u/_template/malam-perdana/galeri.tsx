'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { suara } from './bunyi';
import { Butiran } from './hiasan';

/** Dua pita film bersilang arah. Digeser jari keduanya melaju dengan kelembaman; bingkai diketuk membesar. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const kotak = useRef<HTMLDivElement>(null);
  const m = useRef({ x: 0, v: 0, tuju: null as number | null, jari: null as null | { x: number; t: number; awal: number }, geser: false, detak: 0 });
  const gambar = useRef<() => void>(() => {});
  const [besar, setBesar] = useState<number | null>(null);
  const n = foto.length;
  /* Cukup salinan untuk menutup layar lebar; salinan tidak dibacakan. */
  const salin = Math.ceil(13 / n) + 1;

  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    const pita = [...el.querySelectorAll<HTMLElement>('.mp-pita-film')];
    const q = m.current;
    const diam = kurangiGerak();
    let [bingkai, lalu, L] = [0, 0, 0];
    const ukur = () => { L = (pita[0].firstElementChild as HTMLElement).offsetWidth; gambar.current(); };
    gambar.current = () => {
      const S = L * n;
      if (!S) return;
      const a = ((q.x % S) + S) % S;
      pita[0].style.transform = `translate3d(${a - S}px,0,0)`;
      pita[1].style.transform = `translate3d(${-a}px,0,0)`;
    };
    const langkah = (kini: number) => {
      const dt = Math.min(0.04, (kini - lalu) / 1000);
      lalu = kini;
      if (q.tuju !== null) { const s = q.tuju - q.x; q.v = s * 7; if (Math.abs(s) < 0.5) { q.x = q.tuju; q.tuju = null; q.v = 0; } }
      else if (!q.jari) q.v += ((q.v < 0 ? -16 : 16) - q.v) * (1 - Math.exp(-dt * 1.5));
      if (!q.jari) q.x += q.v * dt;
      const d = Math.floor(q.x / Math.max(1, L));
      if (d !== q.detak) { q.detak = d; if (Math.abs(q.v) > 120) suara.langkah(((d % 6) + 6) % 6); }
      gambar.current();
      bingkai = requestAnimationFrame(langkah);
    };
    const io = new IntersectionObserver((e) => {
      cancelAnimationFrame(bingkai); bingkai = 0;
      if (e[e.length - 1].isIntersecting && !diam) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); }
    });
    const ro = new ResizeObserver(ukur);
    io.observe(el); ro.observe(pita[0]); ukur();
    return () => { cancelAnimationFrame(bingkai); io.disconnect(); ro.disconnect(); };
  }, [n]);

  const tekan = (e: PointerEvent) => { const q = m.current; q.jari = { x: e.clientX, t: performance.now(), awal: e.clientX }; q.geser = false; q.tuju = null; };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (!q.jari) return;
    if (!q.geser && Math.abs(e.clientX - q.jari.awal) > 8) { q.geser = true; e.currentTarget.setPointerCapture(e.pointerId); }
    const kini = performance.now();
    const d = e.clientX - q.jari.x;
    q.x += d;
    q.v = q.v * 0.6 + (d / Math.max(0.008, (kini - q.jari.t) / 1000)) * 0.4;
    q.jari.x = e.clientX; q.jari.t = kini;
    if (kurangiGerak()) gambar.current();
  };
  const lepas = () => {
    const q = m.current;
    if (!q.jari) return;
    if (performance.now() - q.jari.t > 90) q.v = 0;
    q.v = Math.max(-2600, Math.min(2600, q.v));
    q.jari = null;
    if (q.geser) getar(6);
  };
  const langkahi = (a: number) => {
    const q = m.current;
    const L = (kotak.current?.querySelector('.mp-pita-film li') as HTMLElement | null)?.offsetWidth ?? 200;
    q.tuju = Math.round(((q.tuju ?? q.x) + a * L) / L) * L;
    suara.langkah(3);
    if (kurangiGerak()) { q.x = q.tuju; q.tuju = null; gambar.current(); }
  };
  /** Bingkai yang difokuskan papan ketik digeser ke tengah layar. */
  const tengahkan = (li: HTMLElement) => { const r = li.getBoundingClientRect(); const q = m.current; q.tuju = q.x + (innerWidth / 2 - r.left - r.width / 2); if (kurangiGerak()) { q.x = q.tuju; q.tuju = null; gambar.current(); } };

  return (
    <>
      <div ref={kotak} className="mp-galeri tm-tanpa-ketuk ad-boleh-lebar" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
        {[0, 1].map((p) => (
          <div key={p} className="mp-jalur-film" aria-hidden={p ? true : undefined}>
            <ul className="mp-pita-film">
              {Array.from({ length: n * salin }, (_, k) => {
                const i = p ? n - 1 - (k % n) : k % n;
                /* Salinan kedua yang dibacakan karena salinan pertama biasanya di luar layar. */
                const utama = !p && k >= n && k < n * 2;
                return (
                  <li key={k} aria-hidden={utama ? undefined : true}>
                    <button type="button" tabIndex={utama ? undefined : -1} aria-label={`Perbesar: ${foto[i].alt}`} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) tengahkan(e.currentTarget); }} onClick={(e) => { if (!m.current.geser || e.detail === 0) setBesar(i); }}>
                      <img src={foto[i].src} alt="" loading="lazy" draggable={false} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <Butiran />
      </div>
      <div className="ad-baris mp-tengahkan">
        <button className="ad-tombol" type="button" onClick={() => langkahi(1)}>Mundurkan pita</button>
        <button className="ad-tombol" type="button" onClick={() => langkahi(-1)}>Majukan pita</button>
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
