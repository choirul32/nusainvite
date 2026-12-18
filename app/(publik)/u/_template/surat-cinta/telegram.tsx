'use client';

import { useEffect, useRef } from 'react';
import { Ikon } from './umum';
import { usePantau, kurangiGerak } from './pakai-efek';
import { desis } from './bunyi';

/* Telegram siaran langsung: teks diketik huruf demi huruf saat masuk layar (sekali). */

export default function Telegram({ teks, url }: { teks: string; url: string }) {
  const akar = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const kata = teks.trim().split(/\s+/);

  useEffect(() => () => clearInterval(timer.current), []);

  usePantau(akar, () => {
    const huruf = [...(isi.current?.querySelectorAll('.sc-h') ?? [])];
    if (kurangiGerak()) { huruf.forEach((h) => h.classList.add('sc-on')); return; }
    let j = 0;
    timer.current = setInterval(() => {
      if (j >= huruf.length) { clearInterval(timer.current); return; }
      huruf[j++].classList.add('sc-on');
      if (j % 3 === 0) desis(0.02, 2000, 4, 0.06);
    }, 32);
  }, { ambang: 0.6 });

  return (
    <div className="sc-telegram sc-muncul" ref={akar}>
      <b><span>TELEGRAM</span><span>SIARAN LANGSUNG</span></b>
      <p>
        <span className="sc-sr">{teks}</span>
        <span ref={isi} aria-hidden="true">
          {kata.map((k, i) => (
            <span key={i}>
              <span className="sc-kata">{[...k].map((c, j) => <span key={j} className="sc-h">{c}</span>)}</span>
              {i < kata.length - 1 ? ' ' : null}
            </span>
          ))}
        </span>
      </p>
      <a href={url} target="_blank" rel="noopener noreferrer"><Ikon id="putar" />Tonton siaran</a>
    </div>
  );
}
