'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { ANGGREK, PUTIH, TIRAI, VANDA } from './aset';
import { gemerisik, suara } from './bunyi';

const HIAS = [ANGGREK, PUTIH, VANDA];

/* Galeri: lorong ke dalam hutan. Tiap foto berdiri di kedalamannya sendiri; diusap ke samping, tamu berjalan
   maju melewati foto dan daun di kiri kanannya. */
export default function Galeri({ foto }: { foto: FotoGaleri[] }) {
  const lorong = useRef<HTMLDivElement>(null);
  const k = useRef({ pos: 0, mau: 0, x: 0, awal: 0, usap: false, geser: 0, bingkai: 0 });
  const [ke, setKe] = useState(0);
  const [besar, setBesar] = useState<number | null>(null);

  const pasang = useCallback(() => {
    const b = k.current;
    lorong.current?.querySelectorAll<HTMLElement>('[data-d]').forEach((el) => {
      const j = Number(el.dataset.d) - b.pos;
      const skala = j >= 0 ? 1 / (1 + j * 0.62) : 1 - j * 1.9;
      el.style.transform = `translate(-50%, -50%) translateY(${j > 0 ? -j * 13 : 0}px) scale(${skala.toFixed(4)})`;
      el.style.opacity = String(Math.max(0, Math.min(1, j >= 0 ? 1.25 - j * 0.32 : 1 + j * 1.7)));
      el.style.filter = j > 0.05 ? `brightness(${(1 / (1 + j * 0.55)).toFixed(3)})` : '';
      el.style.zIndex = String(60 - Math.round(Number(el.dataset.d) * 10));
      el.style.visibility = j < -0.62 || j > 4 ? 'hidden' : 'visible';
    });
  }, []);
  const jalan = useCallback(() => {
    const b = k.current;
    if (b.bingkai) return;
    const langkah = () => {
      const beda = b.mau - b.pos;
      b.pos = kurangiGerak() || Math.abs(beda) < 0.002 ? b.mau : b.pos + beda * 0.12;
      pasang();
      b.bingkai = b.pos === b.mau && !b.usap ? 0 : requestAnimationFrame(langkah);
    };
    b.bingkai = requestAnimationFrame(langkah);
  }, [pasang]);
  useEffect(() => { pasang(); const b = k.current; return () => { cancelAnimationFrame(b.bingkai); b.bingkai = 0; }; }, [pasang]);

  const pergi = (n: number) => { const i = Math.max(0, Math.min(foto.length - 1, n)); k.current.mau = i; if (i !== ke) { setKe(i); gemerisik(0.8); suara.tumbuh(i); } jalan(); };

  return (
    <>
      <div
        ref={lorong} className="ra-lorong"
        onPointerDown={(e) => { Object.assign(k.current, { usap: true, x: e.clientX, awal: k.current.mau, geser: 0 }); }}
        onPointerMove={(e) => { const b = k.current; if (!b.usap) return; b.geser = e.clientX - b.x; if (Math.abs(b.geser) < 8) return; b.mau = Math.max(-0.2, Math.min(foto.length - 0.8, b.awal - b.geser / 190)); jalan(); }}
        onPointerUp={() => { const b = k.current; if (!b.usap) return; b.usap = false; if (Math.abs(b.geser) > 8) pergi(Math.abs(b.geser) > 40 ? b.awal - Math.sign(b.geser) * Math.max(1, Math.round(Math.abs(b.geser) / 190)) : b.awal); }}
        onPointerCancel={() => { const b = k.current; b.usap = false; pergi(ke); }}
      >
        {foto.map((f, i) => (
          <div key={i}>
            <button type="button" data-d={i} className="ra-foto" tabIndex={i === ke ? 0 : -1} aria-hidden={i !== ke} aria-label={`Perbesar: ${f.alt}`} onClick={() => { if (Math.abs(k.current.geser) < 8) { if (i === ke) setBesar(i); else pergi(i); } }}>
              <img src={f.src} alt={f.alt} loading="lazy" draggable={false} />
              {[0, 1, 2, 3].map((n) => <img key={n} className={`ra-pojok ra-pojok-${n}`} src={HIAS[(i + n) % 3].src} alt="" loading="lazy" draggable={false} />)}
            </button>
            <div data-d={i + 0.5} className="ra-gapura" aria-hidden="true"><img src={TIRAI[i % 2].src} alt="" loading="lazy" draggable={false} /><img src={TIRAI[(i + 1) % 2].src} alt="" loading="lazy" draggable={false} /></div>
          </div>
        ))}
      </div>
      <p className="tm-ket" aria-live="polite">{foto[ke].ket || `Foto ${ke + 1} dari ${foto.length}`}</p>
      {foto.length > 1 ? <div className="ad-baris"><button className="ad-tombol" type="button" disabled={ke === 0} onClick={() => pergi(ke - 1)}>Mundur</button><button className="ad-tombol" type="button" disabled={ke === foto.length - 1} onClick={() => pergi(ke + 1)}>Masuk lebih dalam</button></div> : null}
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </>
  );
}
