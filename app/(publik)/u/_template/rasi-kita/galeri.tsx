'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { suara } from './bunyi';

const PUTAR = 360;

/** Prisma kristal: tiap sisinya satu foto. Diputar jari dengan kelembaman; sisi yang diketuk membesar. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const kotak = useRef<HTMLDivElement>(null);
  const batang = useRef<HTMLUListElement>(null);
  const m = useRef({ a: 0, v: 0, tuju: null as number | null, jari: null as null | { x: number; t: number; awal: number }, geser: false, detak: 0 });
  const gambar = useRef<() => void>(() => {});
  const [besar, setBesar] = useState<number | null>(null);
  /* Paling sedikit enam sisi; foto yang sedikit diulang dan ulangannya tidak dibacakan. */
  const n = Math.max(6, foto.length);
  const s = PUTAR / n;
  /* Jarak sumbu ke sisi dalam lebar sisi, lalu kemiringan dan panjang keping ujungnya. */
  const r = 0.5 / Math.tan(Math.PI / n);
  const t = r * 0.62;
  const ukuran = { '--r': r.toFixed(4), '--miring': `${((Math.atan(r / t) * 180) / Math.PI).toFixed(2)}deg`, '--ujung': Math.hypot(r, t).toFixed(4), '--t': t.toFixed(4) } as CSSProperties;

  useEffect(() => {
    const [el, b] = [kotak.current, batang.current];
    if (!el || !b) return;
    const sisi = [...b.children] as HTMLElement[];
    const q = m.current;
    const diam = kurangiGerak();
    let [bingkai, lalu] = [0, 0];
    gambar.current = () => {
      b.style.transform = `translateZ(calc(var(--r) * var(--w) * -1)) rotateY(${q.a.toFixed(2)}deg)`;
      sisi.forEach((x, i) => {
        const c = Math.cos(((q.a + i * s) * Math.PI) / 180);
        x.style.setProperty('--gelap', Math.max(0, Math.min(0.78, 0.92 - c)).toFixed(3));
        x.style.visibility = c > 0.05 ? 'visible' : 'hidden';
      });
    };
    const langkah = (kini: number) => {
      const dt = Math.min(0.04, Math.max(0, kini - lalu) / 1000);
      lalu = kini;
      if (q.tuju !== null) { const d = q.tuju - q.a; q.v += (d * 46 - q.v * 11) * dt; if (Math.abs(d) < 0.1 && Math.abs(q.v) < 1) { q.a = q.tuju; q.tuju = null; q.v = 0; } }
      else if (!q.jari) q.v += ((q.v < 0 ? -9 : 9) - q.v) * (1 - Math.exp(-dt * 1.3));
      if (!q.jari) q.a += q.v * dt;
      const d = Math.floor(q.a / s);
      if (d !== q.detak) { q.detak = d; if (Math.abs(q.v) > 60) suara.langkah(((d % 7) + 7) % 7); }
      gambar.current();
      bingkai = requestAnimationFrame(langkah);
    };
    const io = new IntersectionObserver((e) => {
      cancelAnimationFrame(bingkai); bingkai = 0;
      if (e[e.length - 1].isIntersecting && !diam) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); }
    });
    io.observe(el);
    gambar.current();
    return () => { cancelAnimationFrame(bingkai); io.disconnect(); };
  }, [s]);

  const tekan = (e: PointerEvent) => { const q = m.current; q.jari = { x: e.clientX, t: performance.now(), awal: e.clientX }; q.geser = false; q.tuju = null; };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (!q.jari) return;
    if (!q.geser && Math.abs(e.clientX - q.jari.awal) > 8) { q.geser = true; e.currentTarget.setPointerCapture(e.pointerId); }
    const kini = performance.now();
    const d = ((e.clientX - q.jari.x) / (batang.current?.offsetWidth || 220)) * s * 1.15;
    q.a += d;
    q.v = q.v * 0.6 + (d / Math.max(0.008, (kini - q.jari.t) / 1000)) * 0.4;
    q.jari.x = e.clientX; q.jari.t = kini;
    if (kurangiGerak()) gambar.current();
  };
  const lepas = () => {
    const q = m.current;
    if (!q.jari) return;
    if (performance.now() - q.jari.t > 90) q.v = 0;
    q.v = Math.max(-520, Math.min(520, q.v));
    q.jari = null;
    if (q.geser) getar(6);
  };
  const menuju = (a: number) => { const q = m.current; q.tuju = a; if (kurangiGerak()) { q.a = a; q.tuju = null; gambar.current(); } };
  const ke = (i: number) => { const d = -i * s; menuju(d + Math.round((m.current.a - d) / PUTAR) * PUTAR); };
  const langkahi = (d: number) => { const q = m.current; menuju((Math.round((q.tuju ?? q.a) / s) + d) * s); suara.langkah(4); };

  return (
    <>
      <div ref={kotak} className="rk-galeri tm-tanpa-ketuk ad-boleh-lebar" style={ukuran} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
        <i className="rk-berkas" aria-hidden="true" />
        <ul ref={batang} className="rk-prisma">
          {Array.from({ length: n }, (_, i) => {
            const f = foto[i % foto.length];
            const salinan = i >= foto.length;
            return (
              <li key={i} aria-hidden={salinan || undefined} style={{ transform: `rotateY(${i * s}deg) translateZ(calc(var(--r) * var(--w)))` }}>
                <button type="button" tabIndex={salinan ? -1 : undefined} aria-label={`Perbesar: ${f.alt}`} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) ke(i); }} onClick={(e) => { if (!m.current.geser || e.detail === 0) setBesar(i % foto.length); }}>
                  <img src={f.src} alt="" loading="lazy" draggable={false} />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="ad-baris rk-tengahkan">
        <button className="ad-tombol" type="button" aria-label="Foto sebelumnya" onClick={() => langkahi(1)}>Sebelumnya</button>
        <button className="ad-tombol" type="button" aria-label="Foto berikutnya" onClick={() => langkahi(-1)}>Berikutnya</button>
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
