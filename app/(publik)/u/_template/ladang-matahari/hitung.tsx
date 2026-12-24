'use client';
/* eslint-disable @next/next/no-img-element */

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { CORNFLOWER, DAISY, KELOPAK, KOSMOS } from './aset';

/* Hitung mundur dari biji: satu biji untuk tiap hari yang tersisa, tersusun spiral seperti di alam. */
const LIDAH = Array.from({ length: 26 }, (_, i) => i);
const bulat = (n: number) => Math.round(n * 10) / 10;
const biji = (n: number) => Array.from({ length: n }, (_, i) => { const r = 37 + Math.sqrt((i + 0.5) / n) * 58 * Math.min(1, 0.35 + n / 90); const s = i * 2.399963; return { x: bulat(100 + Math.cos(s) * r), y: bulat(100 + Math.sin(s) * r) }; });

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const hari = sisa?.hari ?? 0;
  const isi = biji(Math.min(400, hari));
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className="lm-cakram" role="timer" aria-live="off" aria-label={sisa ? `${hari} hari lagi` : undefined}>
        <div aria-hidden="true">{LIDAH.map((i) => <i key={i} style={{ '--n': i } as CSSProperties}><img src={KELOPAK.src} alt="" draggable={false} /></i>)}</div>
        <svg viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="99" fill="#4a2c14" />
          {isi.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={isi.length > 200 ? 2.6 : 3.4} fill={i % 3 ? '#e9a92b' : '#f8d877'} stroke="#2a170a" strokeWidth="1" />)}
        </svg>
        <p><b>{sisa ? hari : '–'}</b><span>hari</span></p>
      </div>
      <p className="tm-ket">Satu biji untuk tiap hari yang tersisa.</p>
      <ul className="lm-kecil">
        {([[sisa?.jam, 'jam', DAISY], [sisa?.menit, 'menit', KOSMOS], [sisa?.detik, 'detik', CORNFLOWER]] as const).map(([n, nama, g]) => <li key={nama}><img src={g.src} alt="" loading="lazy" draggable={false} /><b>{n === undefined ? '–' : dua(n)}</b><span>{nama}</span></li>)}
      </ul>
    </>
  );
}
