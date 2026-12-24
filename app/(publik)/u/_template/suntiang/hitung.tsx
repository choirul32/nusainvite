'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { PIRING } from './aset';

/* Hitung mundur di empat piring yang berputar, masing-masing dikelilingi jejak cahaya lilin tari piring. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const s = sisa ?? { hari: 0, jam: 0, menit: 0, detik: 0 };
  const isi = [[String(s.hari), 'hari'], [dua(s.jam), 'jam'], [dua(s.menit), 'menit'], [dua(s.detik), 'detik']];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className={`mn-piring${sisa ? '' : ' mn-kosong'}`} role="timer" aria-live="off" aria-label={`${s.hari} hari lagi`}>
        {isi.map(([angka, nama], i) => (
          <div key={nama} style={{ '--i': i } as CSSProperties}>
            <i className="mn-lilin" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img key={i === 3 ? angka : undefined} className={i === 3 ? 'mn-ayun' : undefined} src={PIRING.src} alt="" width={PIRING.w} height={PIRING.h} draggable={false} />
            <p><b>{angka}</b><span>{nama}</span></p>
          </div>
        ))}
      </div>
    </>
  );
}
