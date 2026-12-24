'use client';

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { PADMA, TERATAI } from './aset';

/* Hitung mundur di atas empat daun teratai. Riak keluar dari daun detik setiap angkanya berganti. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const s = sisa ?? { hari: 0, jam: 0, menit: 0, detik: 0 };
  const isi = [[String(s.hari), 'hari'], [dua(s.jam), 'jam'], [dua(s.menit), 'menit'], [dua(s.detik), 'detik']];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className={`tj-telaga${sisa ? '' : ' tj-kosong'}`} role="timer" aria-live="off" aria-label={`${s.hari} hari lagi`}>
        {isi.map(([angka, nama], i) => (
          <div key={nama} className={`tj-daunan tj-daunan-${i + 1}`}>
            {i === 3 ? <i key={angka} className="tj-riak" /> : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={TERATAI.src} alt="" width={TERATAI.w} height={TERATAI.h} draggable={false} />
            <p><b key={i === 3 ? angka : undefined}>{angka}</b><span>{nama}</span></p>
          </div>
        ))}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {[1, 2].map((n) => <img key={n} className={`tj-padma tj-padma-${n}`} src={PADMA.src} alt="" width={PADMA.w} height={PADMA.h} loading="lazy" draggable={false} />)}
      </div>
    </>
  );
}
