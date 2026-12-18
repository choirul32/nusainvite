'use client';

import { useEffect, useRef, useState } from 'react';
import { usePantau, kurangiGerak } from './pakai-efek';
import { suaraPena } from './bunyi';

/* Kutipan ditulis tangan huruf demi huruf dengan pena dan bunyi goresan. Hurufnya sudah dirender
   sebagai <span>; efek menyalakan kelas sc-on lewat classList (tanpa render ulang tiap huruf). */

export type DataKutipan = { teks: string; sumber: string };

export default function Kutipan({ d }: { d: DataKutipan }) {
  const akar = useRef<HTMLDivElement>(null);
  const tulis = useRef<HTMLSpanElement>(null);
  const pena = useRef<SVGSVGElement>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const [selesai, setSelesai] = useState(false);
  const kata = d.teks.trim().split(/\s+/);

  useEffect(() => () => clearInterval(timer.current), []);

  const tamatkan = () => {
    clearInterval(timer.current);
    tulis.current?.querySelectorAll('.sc-h').forEach((h) => h.classList.add('sc-on'));
    pena.current?.classList.remove('sc-aktif');
    setSelesai(true);
  };

  const mulai = () => {
    const huruf = [...(tulis.current?.querySelectorAll<HTMLElement>('.sc-h') ?? [])];
    if (kurangiGerak() || huruf.length === 0) { tamatkan(); return; }
    pena.current?.classList.add('sc-aktif');
    let idx = 0;
    timer.current = setInterval(() => {
      for (let n = 0; n < 2 && idx < huruf.length; n++) huruf[idx++].classList.add('sc-on');
      const h = huruf[idx - 1];
      if (h && pena.current) pena.current.style.transform = `translate3d(${h.offsetLeft + h.offsetWidth}px,${h.offsetTop + h.offsetHeight * 0.85}px,0)`;
      if (idx % 6 === 0) suaraPena();
      if (idx >= huruf.length) tamatkan();
    }, 36);
  };

  usePantau(akar, mulai, { ambang: 0.45 });

  return (
    <section className="sc-kertas sc-m-kanan" style={{ ['--r' as string]: '1.2deg' }}>
      <div className={`sc-isi sc-perkamen sc-kutipan${selesai ? ' sc-selesai' : ''}`} ref={akar}>
        <blockquote>
          <span className="sc-sr">{d.teks}</span>
          <span className="sc-tulis sc-siap" ref={tulis} aria-hidden="true">
            {kata.map((k, i) => (
              <span key={i}>
                <span className="sc-kata">{[...k].map((c, j) => <span key={j} className="sc-h">{c}</span>)}</span>
                {i < kata.length - 1 ? ' ' : null}
              </span>
            ))}
          </span>
          <svg className="sc-pena" ref={pena} aria-hidden="true"><use href="#sc-pena" /></svg>
          {d.sumber ? <cite>{d.sumber}</cite> : null}
        </blockquote>
        {selesai ? null : <button className="sc-lewati" type="button" onClick={tamatkan}>Tampilkan semua</button>}
      </div>
    </section>
  );
}
