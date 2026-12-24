'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { kurangiGerak } from '../popup-jawa/gerak';
import { PAYUNG } from './aset';
import { bunyiPetik } from './bunyi';

/* Galeri roda: foto berdiri di tepi payung besar yang bisa diputar dengan jari dan berhenti tepat di
   satu foto. Foto diulang sampai roda penuh. */

const LANGKAH = 40;
const SLOT = 360 / LANGKAH;

export default function RodaGaleri({ foto }: { foto: FotoGaleri[] }) {
  const roda = useRef<HTMLDivElement>(null);
  const k = useRef({ s: 0, w: 0, x: 0, t: 0, tarik: false, geser: 0, bingkai: 0, lalu: 0, tujuan: null as number | null, ke: 0 });
  const [depan, setDepan] = useState(0);
  const [besar, setBesar] = useState<number | null>(null);
  /* Jumlah slot = kelipatan banyak foto terdekat di atas 9, supaya sambungan roda tidak melompat. */
  const banyak = Math.ceil(SLOT / foto.length) * foto.length;
  const sudut = 360 / banyak;

  const gambar = useCallback(() => {
    const b = k.current;
    roda.current?.style.setProperty('--s', `${b.s}deg`);
    const ke = Math.round(-b.s / sudut);
    if (ke !== b.ke) {
      bunyiPetik(5 + (((ke % 7) + 7) % 7));
      b.ke = ke;
      setDepan(((ke % foto.length) + foto.length) % foto.length);
    }
  }, [foto.length, sudut]);

  const jalan = useCallback(() => {
    const b = k.current;
    if (b.bingkai) return;
    b.lalu = performance.now();
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - b.lalu) / 1000);
      b.lalu = kini;
      if (!b.tarik) {
        if (b.tujuan === null) {
          b.w *= Math.exp(-2.6 * dt);
          b.s += b.w * dt;
          if (Math.abs(b.w) < 50) b.tujuan = Math.round((b.s + b.w * 0.18) / sudut) * sudut;
        } else {
          b.s += (b.tujuan - b.s) * Math.min(1, dt * 9);
          if (Math.abs(b.tujuan - b.s) < 0.05) { b.s = b.tujuan; gambar(); b.bingkai = 0; return; }
        }
      }
      gambar();
      b.bingkai = requestAnimationFrame(langkah);
    };
    b.bingkai = requestAnimationFrame(langkah);
  }, [gambar, sudut]);
  useEffect(() => { const b = k.current; return () => { cancelAnimationFrame(b.bingkai); b.bingkai = 0; }; }, []);

  const pindah = (n: number) => {
    const b = k.current;
    b.tujuan = Math.round((b.tujuan ?? b.s) / sudut) * sudut - n * sudut;
    if (kurangiGerak()) { b.s = b.tujuan; gambar(); } else jalan();
  };
  const saatTekan = (e: PointerEvent) => { Object.assign(k.current, { tarik: true, x: e.clientX, t: e.timeStamp, w: 0, geser: 0, tujuan: null }); };
  const saatGeser = (e: PointerEvent<HTMLDivElement>) => {
    const b = k.current;
    if (!b.tarik) return;
    const dx = e.clientX - b.x;
    b.geser += Math.abs(dx);
    if (b.geser > 6 && !e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.setPointerCapture(e.pointerId);
    const putar = (dx / Math.max(260, e.currentTarget.clientHeight * 0.72)) * 57.3;
    b.w = b.w * 0.5 + (putar / Math.max(0.008, (e.timeStamp - b.t) / 1000)) * 0.5;
    b.s += putar; b.x = e.clientX; b.t = e.timeStamp;
    jalan();
  };
  const saatLepas = () => { const b = k.current; if (b.tarik) { b.tarik = false; jalan(); } };

  return (
    <>
      <div className="pg-roda" onPointerDown={saatTekan} onPointerMove={saatGeser} onPointerUp={saatLepas} onPointerCancel={saatLepas}>
        <div ref={roda} className="pg-putaran">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pg-alas" src={PAYUNG.kuning.src} alt="" width={640} height={640} loading="lazy" draggable={false} />
          <ul>
            {Array.from({ length: banyak }, (_, i) => {
              const f = foto[i % foto.length];
              return (
                <li key={i} style={{ '--a': `${i * sudut}deg` } as CSSProperties} aria-hidden={i >= foto.length}>
                  <button type="button" tabIndex={i >= foto.length ? -1 : 0} aria-label={`Perbesar foto: ${f.alt}`} onClick={() => { if (k.current.geser < 8) setBesar(i % foto.length); }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.src} alt="" loading="lazy" draggable={false} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <div className="pg-kemudi">
        <button className="ad-tombol" type="button" onClick={() => pindah(-1)} aria-label="Foto sebelumnya">‹</button>
        <p aria-live="polite">{foto[depan]?.ket || `Foto ${depan + 1} dari ${foto.length}`}</p>
        <button className="ad-tombol" type="button" onClick={() => pindah(1)} aria-label="Foto berikutnya">›</button>
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
