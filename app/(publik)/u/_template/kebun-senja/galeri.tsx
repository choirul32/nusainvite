'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { useAyun } from '../laris/ayun';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { goyang } from './bunyi';

type Dorong = (v: number) => void;

/** Satu foto yang dijepit di tali. Ditarik jari ia berayun; diketuk ia membesar. */
function Jepitan({ f, i, daftar, saat }: { f: FotoGaleri; i: number; daftar: (d: Dorong) => () => void; saat: () => void }) {
  const kotak = useRef<HTMLLIElement>(null);
  const awal = useRef({ x: 0, jauh: false });
  const { dorong, jari } = useAyun(kotak, { kaku: 26, redam: 1.1, batas: 0.42 });
  useEffect(() => daftar((v) => dorong(v * (i % 2 ? 1 : 0.8))), [daftar, dorong, i]);
  return (
    <li ref={kotak} style={{ '--i': i } as CSSProperties}>
      <button
        type="button" aria-label={`Perbesar: ${f.alt}`}
        onPointerDown={(e) => { awal.current = { x: e.clientX, jauh: false }; jari.onPointerDown(e); }}
        onPointerMove={(e) => { if (Math.abs(e.clientX - awal.current.x) > 10 && !awal.current.jauh && e.buttons) { awal.current.jauh = true; goyang(); } if (awal.current.jauh) jari.onPointerMove(e); }}
        onPointerUp={jari.onPointerUp} onPointerCancel={jari.onPointerCancel}
        onClick={() => { if (!awal.current.jauh) saat(); }}
      >
        <i aria-hidden="true" /><i aria-hidden="true" />
        <img src={f.src} alt="" loading="lazy" draggable={false} />
        {f.ket ? <span>{f.ket}</span> : null}
      </button>
    </li>
  );
}

/** Foto dijepit di tali jemuran antara dua tiang. Guliran halaman ikut mengayunnya seperti angin. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const kotak = useRef<HTMLDivElement>(null);
  const semua = useRef(new Set<Dorong>());
  const [besar, setBesar] = useState<number | null>(null);
  const [daftar] = useState(() => (d: Dorong) => { semua.current.add(d); return () => { semua.current.delete(d); }; });
  useEffect(() => {
    const el = kotak.current;
    if (!el) return;
    let [tampak, y, t] = [false, window.scrollY, performance.now()];
    const saat = () => {
      const kini = performance.now();
      if (!tampak || kini - t < 90) return;
      const v = Math.max(-1, Math.min(1, ((window.scrollY - y) / (kini - t)) * 0.5));
      y = window.scrollY; t = kini;
      if (Math.abs(v) > 0.05) semua.current.forEach((d) => d(v * 0.55));
    };
    const io = new IntersectionObserver((e) => { tampak = e[e.length - 1].isIntersecting; y = window.scrollY; t = performance.now(); });
    io.observe(el);
    window.addEventListener('scroll', saat, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', saat); };
  }, []);
  const baris = Array.from({ length: Math.ceil(foto.length / 2) }, (_, i) => foto.slice(i * 2, i * 2 + 2));
  return (
    <>
      <div ref={kotak} className="kb-galeri tm-tanpa-ketuk">
        {baris.map((b, r) => (
          <div key={r} className="kb-tali">
            <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 26 100 2" vectorEffect="non-scaling-stroke" /></svg>
            <ul>{b.map((f, k) => <Jepitan key={k} f={f} i={r * 2 + k} daftar={daftar} saat={() => setBesar(r * 2 + k)} />)}</ul>
          </div>
        ))}
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
