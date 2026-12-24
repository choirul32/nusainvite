'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { KABIN, KAKI, RODA } from './aset';
import { suara } from './bunyi';
import Kejar from './kejar';

type Mesin = { sudut: number; laju: number; ayun: number; vayun: number; tuju: number | null; jari: { x: number; t: number; awal: number } | null; geser: boolean };
const PUTAR = Math.PI * 2;

/** Bianglala: tiap kabin satu foto. Roda diputar jari dan terus melaju; kabinnya tetap tegak. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const kotak = useRef<HTMLDivElement>(null);
  const roda = useRef<HTMLDivElement>(null);
  const m = useRef<Mesin>({ sudut: 0, laju: 0, ayun: 0, vayun: 0, tuju: null, jari: null, geser: false });
  const gambar = useRef<() => void>(() => {});
  const [besar, setBesar] = useState<number | null>(null);
  /* Roda selalu berisi sedikitnya enam kabin; foto yang sedikit diulang dan ulangannya tidak dibacakan. */
  const ulang = Math.ceil(6 / foto.length);
  const kabin = Array.from({ length: foto.length * ulang }, (_, i) => ({ f: foto[i % foto.length], i: i % foto.length, salinan: i >= foto.length }));
  const n = kabin.length;

  useEffect(() => {
    const [el, r] = [kotak.current, roda.current];
    if (!el || !r) return;
    const isi = [...el.querySelectorAll<HTMLElement>('.pm-kabin')];
    const q = m.current;
    const diam = kurangiGerak();
    let [bingkai, lalu, R, detak] = [0, 0, r.offsetWidth / 2, 0];
    gambar.current = () => {
      r.style.transform = `rotate(${q.sudut}rad)`;
      isi.forEach((k, i) => {
        const a = q.sudut + (i / n) * PUTAR;
        k.style.transform = `translate3d(${Math.sin(a) * R * 0.965}px,${-Math.cos(a) * R * 0.965}px,0) rotate(${q.ayun}rad)`;
        k.style.zIndex = String(Math.round(10 + Math.cos(a) * 5));
      });
    };
    const langkah = (kini: number) => {
      const dt = Math.min(0.04, (kini - lalu) / 1000);
      lalu = kini;
      const dulu = q.laju;
      if (q.tuju !== null) {
        const s = q.tuju - q.sudut;
        q.laju += (s * 16 - q.laju * 7) * dt;
        if (Math.abs(s) < 0.002 && Math.abs(q.laju) < 0.01) q.tuju = null;
      } else if (!q.jari) q.laju += ((q.laju < 0 ? -0.09 : 0.09) - q.laju) * (1 - Math.exp(-dt * 0.75));
      if (!q.jari) q.sudut += q.laju * dt;
      q.vayun += (-q.ayun * 26 - q.vayun * 1.7 - ((q.laju - dulu) / Math.max(dt, 0.008)) * 0.35) * dt;
      q.vayun = Math.max(-2.4, Math.min(2.4, q.vayun));
      q.ayun = Math.max(-0.42, Math.min(0.42, q.ayun + q.vayun * dt));
      const d = Math.floor((q.sudut / PUTAR) * n);
      if (d !== detak) { detak = d; if (Math.abs(q.laju) > 0.5) suara.langkah(((d % 7) + 7) % 7); }
      gambar.current();
      bingkai = requestAnimationFrame(langkah);
    };
    const io = new IntersectionObserver((e) => {
      cancelAnimationFrame(bingkai); bingkai = 0;
      if (e[e.length - 1].isIntersecting && !diam) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); }
    });
    const ro = new ResizeObserver(() => { R = r.offsetWidth / 2; gambar.current(); });
    io.observe(el); ro.observe(r);
    return () => { cancelAnimationFrame(bingkai); io.disconnect(); ro.disconnect(); };
  }, [n]);

  const tekan = (e: PointerEvent) => { const q = m.current; q.jari = { x: e.clientX, t: performance.now(), awal: e.clientX }; q.geser = false; q.tuju = null; };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (!q.jari) return;
    if (!q.geser && Math.abs(e.clientX - q.jari.awal) > 8) { q.geser = true; e.currentTarget.setPointerCapture(e.pointerId); }
    const kini = performance.now();
    const d = (e.clientX - q.jari.x) / ((roda.current?.offsetWidth ?? 600) / 2);
    q.sudut += d;
    q.laju = q.laju * 0.6 + (d / Math.max(0.008, (kini - q.jari.t) / 1000)) * 0.4;
    q.jari.x = e.clientX; q.jari.t = kini;
    if (kurangiGerak()) gambar.current();
  };
  const lepas = () => {
    const q = m.current;
    if (!q.jari) return;
    if (performance.now() - q.jari.t > 90) q.laju = 0;
    q.laju = Math.max(-7, Math.min(7, q.laju));
    q.jari = null;
    if (q.geser) getar(8);
  };
  /** Putar roda supaya kabin ke-i berada di puncak. */
  const ke = (i: number) => {
    const q = m.current;
    const s = -(i / n) * PUTAR;
    q.tuju = s + Math.round((q.sudut - s) / PUTAR) * PUTAR;
    if (kurangiGerak()) { q.sudut = q.tuju; q.tuju = null; gambar.current(); }
  };
  const langkahi = (d: number) => { ke((((Math.round((-m.current.sudut / PUTAR) * n) + d) % n) + n) % n); suara.langkah(3); };

  return (
    <>
      <div ref={kotak} className="pm-galeri tm-tanpa-ketuk ad-boleh-lebar" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
        <img className="pm-kaki-galeri" src={KAKI.src} alt="" width={KAKI.w} height={KAKI.h} loading="lazy" draggable={false} />
        <div ref={roda} className="pm-roda" aria-hidden="true"><img src={RODA.src} alt="" width={RODA.w} height={RODA.h} loading="lazy" draggable={false} /><Kejar bulat jarak={21} /></div>
        <ul>
          {kabin.map(({ f, i, salinan }, k) => (
            <li key={k} className="pm-kabin" aria-hidden={salinan || undefined}>
              <button type="button" tabIndex={salinan ? -1 : undefined} aria-label={`Perbesar: ${f.alt}`} onFocus={(e) => { if (e.currentTarget.matches(':focus-visible')) ke(k); }} onClick={() => { if (!m.current.geser) setBesar(i); }}>
                <img className="pm-foto" src={f.src} alt="" loading="lazy" draggable={false} />
                <img src={KABIN.src} alt="" width={KABIN.w} height={KABIN.h} loading="lazy" draggable={false} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="ad-baris pm-tengahkan">
        <button className="ad-tombol" type="button" onClick={() => langkahi(-1)}>Kabin sebelumnya</button>
        <button className="ad-tombol" type="button" onClick={() => langkahi(1)}>Kabin berikutnya</button>
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
