'use client';
/* eslint-disable @next/next/no-img-element */

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { KELOPAK, KUNCUP, MAWAR } from './aset';

/* Hitung mundur berupa mawar enam puluh kelopak: tiap detik satu kelopak gugur, tiap menit mekar lagi. */
const ENAM_PULUH = Array.from({ length: 60 }, (_, i) => i);

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const s = sisa ?? { hari: 0, jam: 0, menit: 0, detik: 59 };
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className={`rm-jam${sisa ? '' : ' rm-kosong'}`} role="timer" aria-live="off" aria-label={`${s.hari} hari lagi`}>
        <div className="rm-kelopak" aria-hidden="true">
          {ENAM_PULUH.map((i) => <i key={i} className={i === s.detik ? 'rm-gugur' : i > s.detik ? 'rm-habis' : ''} style={{ '--n': i, '--ring': i % 3 } as CSSProperties}><img src={KELOPAK.src} alt="" draggable={false} /></i>)}
        </div>
        <p><b>{s.hari}</b><span>hari</span></p>
      </div>
      <ul className="rm-kuncup">
        {[[s.jam, 'jam', KUNCUP.src], [s.menit, 'menit', MAWAR.src], [s.detik, 'detik', KELOPAK.src]].map(([n, nama, src]) => (
          <li key={nama}><img src={String(src)} alt="" loading="lazy" draggable={false} /><b>{sisa ? dua(Number(n)) : '–'}</b><span>{nama}</span></li>
        ))}
      </ul>
      <p className="rm-ket">Tiap detik, satu kelopak gugur.</p>
    </>
  );
}
