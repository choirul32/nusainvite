'use client';

import { useRef, type PointerEvent } from 'react';
import { kataTerpanjang } from './letak';

/* Gapura pembuka: dua daun pintu dibuka dengan digeser atau diketuk; tombol selalu tersedia.
   Lubang pintu tembus pandang, jadi yang terlihat di baliknya adalah kolam sungguhan.
   Gambar bingkai 704x987; lubangnya x 139..564, y 125..881. */

const LUBANG = 'M146 874V338Q146 118 352 118Q558 118 558 338V874Z';
const AMBANG = 0.3;

type Props = { tamu: string; terbuka: boolean; onMasuk: () => void };

export default function Gapura({ tamu, terbuka, onMasuk }: Props) {
  const pintu = useRef<HTMLDivElement>(null);
  const seret = useRef<{ x: number; buka: number; jauh: number } | null>(null);

  const setel = (buka: number, langsung: boolean) => {
    const el = pintu.current;
    if (!el) return;
    el.style.setProperty('--buka', String(buka));
    el.classList.toggle('ts-diseret', langsung);
  };
  const mulai = (e: PointerEvent<HTMLDivElement>) => {
    if (terbuka || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    seret.current = { x: e.clientX, buka: 0, jauh: 0 };
  };
  const gerak = (e: PointerEvent<HTMLDivElement>) => {
    const s = seret.current;
    if (!s) return;
    const jauh = Math.abs(e.clientX - s.x);
    s.jauh = Math.max(s.jauh, jauh);
    s.buka = Math.min(1, jauh / (e.currentTarget.clientWidth * 0.6));
    setel(s.buka, true);
  };
  const selesai = (batal: boolean) => {
    const s = seret.current;
    if (!s) return;
    seret.current = null;
    setel(0, false);
    if (!batal && (s.jauh < 8 || s.buka > AMBANG)) { pintu.current?.style.removeProperty('--buka'); onMasuk(); }
  };

  return (
    <section className={`ts-gapura${terbuka ? ' ts-masuk' : ''}`} aria-label="Gapura masuk" inert={terbuka}>
      <div className="ts-gerbang">
        <div
          className="ts-daun" ref={pintu} aria-hidden="true"
          onPointerDown={mulai} onPointerMove={gerak} onPointerUp={() => selesai(false)} onPointerCancel={() => selesai(true)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/taman-sari/gambar/pintu.webp" alt="" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/taman-sari/gambar/pintu.webp" alt="" draggable={false} />
        </div>
        <svg viewBox="0 0 704 987" aria-hidden="true">
          <pattern id="ts-dinding" width="880" height="220" patternUnits="userSpaceOnUse">
            <image href="/taman-sari/gambar/dinding.webp" width="881" height="221" preserveAspectRatio="none" />
          </pattern>
          <path d={`M-3000 -3000H3700V950H-3000Z${LUBANG}`} fillRule="evenodd" fill="url(#ts-dinding)" />
          <path d="M-3000 948H3700V3000H-3000Z" fill="#b98463" />
          <path d="M-3000 948H3700" stroke="#7d4a38" strokeWidth="8" />
          <image href="/taman-sari/gambar/bingkai.webp" width="704" height="987" />
        </svg>
      </div>
      <div className="ts-kepada">
        <p>Undangan untuk</p>
        <h2 className={tamu.length > 26 ? 'ts-panjang' : undefined} style={{ ['--kata' as string]: kataTerpanjang(tamu) }}>{tamu}</h2>
      </div>
      <div className="ts-pintu">
        <button className="ts-tombol ts-gelap" type="button" onClick={onMasuk}>Masuk ke taman</button>
        <p>atau geser daun pintunya</p>
      </div>
    </section>
  );
}
