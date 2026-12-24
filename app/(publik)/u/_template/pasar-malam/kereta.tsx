'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { DataKisah } from '../popup-jawa/tipe';
import { G, GERBONG, LOKO } from './aset';
import { suara, terompet } from './bunyi';

/** Kisah di atas kereta mini: tiap momen satu gerbong, keretanya maju mengikuti guliran. Bila papannya tidak
    muat di layar (teks panjang, layar pendek) atau gerak dikurangi, gerbongnya berbaris ke bawah. */
export default function Kereta({ kisah }: { kisah: DataKisah[] }) {
  const rel = useRef<HTMLDivElement>(null);
  const rangkai = useRef<HTMLOListElement>(null);
  const [baris, setBaris] = useState(kisah.length < 2);

  useEffect(() => {
    const [r, k] = [rel.current, rangkai.current];
    if (!r || !k || baris) return;
    const gerbong = [...k.children] as HTMLElement[];
    let bingkai = 0;
    let lalu = -2;
    const atur = () => {
      bingkai = 0;
      const q = r.getBoundingClientRect();
      const T = window.innerHeight;
      if (q.top > T * 1.2 || q.bottom < -T * 0.2) return;
      const jarak = r.offsetHeight - T;
      const p = Math.min(1, Math.max(0, -q.top / jarak));
      const masuk = Math.min(1, Math.max(0, 1 - q.top / T));
      const tengah = (g: HTMLElement) => g.offsetLeft + g.offsetWidth / 2;
      /* Perhentian pertama lokomotifnya, lalu gerbong satu per satu. */
      const [pertama, akhir] = [tengah(gerbong[0]) + gerbong[0].offsetWidth, tengah(gerbong[gerbong.length - 1])];
      const x = r.clientWidth / 2 - (pertama + (akhir - pertama) * p) - (1 - masuk) * r.clientWidth * 0.9;
      k.style.transform = `translate3d(${x}px,0,0)`;
      const ke = Math.round(p * gerbong.length) - 1;
      if (ke !== lalu) { if (masuk === 1) suara.langkah(ke * 2 + 2); lalu = ke; gerbong.forEach((g, i) => g.classList.toggle('pm-tengah', i === ke)); }
    };
    const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(atur); };
    const ukur = () => {
      const papan = Math.max(...gerbong.map((g) => (g.firstElementChild as HTMLElement).offsetHeight));
      const muat = papan + gerbong[0].offsetWidth * 0.6 + 130 < window.innerHeight;
      if (!muat || window.matchMedia('(prefers-reduced-motion: reduce)').matches) setBaris(true);
      else minta();
    };
    const ro = new ResizeObserver(ukur);
    ro.observe(k);
    window.addEventListener('scroll', minta, { passive: true });
    window.addEventListener('resize', ukur);
    return () => { cancelAnimationFrame(bingkai); ro.disconnect(); window.removeEventListener('scroll', minta); window.removeEventListener('resize', ukur); };
  }, [baris]);

  return (
    <div ref={rel} className={`pm-rel${baris ? ' pm-baris' : ''}`} style={{ '--gerbong': kisah.length } as CSSProperties}>
      <div className="pm-jalur">
        <h2 className="ad-judul">Kisah kami</h2>
        <img className="pm-bukit" src={G.latar.src} alt="" width={G.latar.w} height={G.latar.h} loading="lazy" draggable={false} />
        <i className="pm-lintasan" aria-hidden="true" />
        <ol ref={rangkai} className="pm-rangkai">
          {kisah.map((k, i) => (
            <li key={i}>
              <div className="pm-kisah">
                {k.tahun ? <p className="pm-tahun">{k.tahun}</p> : null}
                <h3>{k.judul}</h3>
                {k.teks ? <p>{k.teks}</p> : null}
              </div>
              <img src={GERBONG.src} alt="" width={GERBONG.w} height={GERBONG.h} loading="lazy" draggable={false} />
              {i === 0 ? <button type="button" className="pm-loko" aria-label="Bunyikan peluit kereta" onClick={terompet}><i /><i /><i /><img src={LOKO.src} alt="" width={LOKO.w} height={LOKO.h} loading="lazy" draggable={false} /></button> : null}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
