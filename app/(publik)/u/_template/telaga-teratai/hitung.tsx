'use client';
/* eslint-disable @next/next/no-img-element */

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { LENTERA } from './aset';

/** Hitung mundur di empat lentera teratai yang mengapung dengan bayangannya di air. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const isi: [string, string][] = sisa ? [[String(sisa.hari), 'hari'], [dua(sisa.jam), 'jam'], [dua(sisa.menit), 'menit'], [dua(sisa.detik), 'detik']] : [['–', 'hari'], ['–', 'jam'], ['–', 'menit'], ['–', 'detik']];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari lagi` : undefined}><ul className="tt-lentera">
        {isi.map(([angka, nama]) => (
          <li key={nama}>
            <div><img src={LENTERA.src} alt="" width={LENTERA.w} height={LENTERA.h} loading="lazy" draggable={false} /><p><b>{angka}</b><span>{nama}</span></p></div>
            <img className="tt-pantul" src={LENTERA.src} alt="" width={LENTERA.w} height={LENTERA.h} loading="lazy" draggable={false} aria-hidden="true" />
          </li>
        ))}
      </ul></div>
    </>
  );
}
