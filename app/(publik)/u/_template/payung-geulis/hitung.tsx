'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { PAYUNG, type WarnaPayung } from './aset';

/* Hitung mundur di empat payung. Payung detik berputar satu rusuk tiap detik. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const s = sisa ?? { hari: 0, jam: 0, menit: 0, detik: 0 };
  const isi: [WarnaPayung, string, string, number][] = [
    ['merah', String(s.hari), 'hari', -s.hari * 15],
    ['kuning', dua(s.jam), 'jam', -s.jam * 15],
    ['toska', dua(s.menit), 'menit', -s.menit * 15],
    ['ungu', dua(s.detik), 'detik', -s.detik * 15],
  ];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className={`pg-hitung${sisa ? '' : ' pg-kosong'}`} role="timer" aria-live="off" aria-label={`${s.hari} hari lagi`}>
        {isi.map(([w, angka, nama, putar], i) => (
          <div key={nama} className={`pg-angka pg-angka-${i + 1}`} style={{ '--i': i } as CSSProperties}>
            {/* Dari 00 ke 59 sudutnya melompat satu putaran penuh; --putar tanpa transisi saat itu. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PAYUNG[w].src} alt="" width={PAYUNG[w].w} height={PAYUNG[w].h} style={{ rotate: `${putar}deg`, transitionDuration: putar < -870 ? '0s' : undefined }} draggable={false} />
            <p><b>{angka}</b><span>{nama}</span></p>
          </div>
        ))}
      </div>
    </>
  );
}
