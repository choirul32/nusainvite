'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import GaleriBesar from '../adat/galeri-besar';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { FotoGaleri } from '../popup-jawa/tipe';
import { bunyiLontar } from './bunyi';

/* Galeri bilah: foto terbagi tujuh bilah seperti lontar yang diikat. Berganti foto = bilah berputar satu
   per satu. Tiap bilah punya dua muka; muka yang sedang tersembunyi diisi foto berikutnya. */

const BILAH = 7;

export default function KreiGaleri({ foto }: { foto: FotoGaleri[] }) {
  const [k, setK] = useState({ muka: [0, Math.min(1, foto.length - 1)], putar: 0 });
  const [besar, setBesar] = useState<number | null>(null);
  const kotak = useRef<HTMLDivElement>(null);
  const sentuh = useRef(0);
  const usap = useRef<number | null>(null);
  const kini = k.muka[Math.abs(k.putar) % 2];

  const ke = useCallback((n: number, arah: number) => {
    setK((lama) => {
      const depan = Math.abs(lama.putar) % 2;
      const tuju = (n + foto.length) % foto.length;
      if (tuju === lama.muka[depan]) return lama;
      const muka = [...lama.muka];
      muka[1 - depan] = tuju;
      return { muka, putar: lama.putar + arah };
    });
  }, [foto.length]);
  const geser = (n: number) => { sentuh.current = Date.now(); bunyiLontar(kini + n + 3); ke(kini + n, n); };

  /* Berganti sendiri tiap 5 detik selama terlihat, berhenti 15 detik setelah tamu menyentuhnya. */
  useEffect(() => {
    if (foto.length < 2 || kurangiGerak()) return;
    let terlihat = false;
    const io = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; }, { threshold: 0.5 });
    if (kotak.current) io.observe(kotak.current);
    const jam = setInterval(() => {
      if (terlihat && !document.hidden && !document.querySelector('dialog[open]') && Date.now() - sentuh.current > 15000) ke(kini + 1, 1);
    }, 5000);
    return () => { io.disconnect(); clearInterval(jam); };
  }, [foto.length, ke, kini]);

  return (
    <div className="tj-galeri">
      <div
        ref={kotak} className="tj-krei" role="group" aria-label="Foto galeri"
        onPointerDown={(e) => { usap.current = e.clientX; }}
        onPointerUp={(e) => {
          const d = usap.current === null ? 0 : e.clientX - usap.current;
          usap.current = null;
          if (Math.abs(d) > 36 && foto.length > 1) geser(d < 0 ? 1 : -1); else if (Math.abs(d) < 8) setBesar(kini);
        }}
      >
        {Array.from({ length: BILAH }, (_, i) => (
          <i key={i} style={{ '--i': i, '--putar': `${k.putar * 180}deg` } as CSSProperties}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {k.muka.map((f, m) => <b key={m}><img src={foto[f].src} alt="" loading="lazy" draggable={false} /></b>)}
          </i>
        ))}
      </div>
      <p className="tj-ket" aria-live="polite">{foto[kini].ket || `Foto ${kini + 1} dari ${foto.length}`}</p>
      <div className="ad-baris">
        {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(-1)}>Sebelumnya</button> : null}
        {foto.length > 1 ? <button className="ad-tombol" type="button" onClick={() => geser(1)}>Berikutnya</button> : null}
        <button className="ad-tombol" type="button" onClick={() => setBesar(kini)}>Perbesar</button>
      </div>
      <GaleriBesar foto={foto} ke={besar} onKe={setBesar} />
    </div>
  );
}
