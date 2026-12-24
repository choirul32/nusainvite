'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { Kertas } from './panel';

/** Hitung mundur: tiap angka di potongan kertas berwarna yang miring ke arahnya sendiri. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const hari = sisa ? String(sisa.hari) : '--';
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <Kertas benih={12} isi={['papan', 'ketupat', 'arsir', 'daun']} kelas="tk-hitung">
        <div role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
          <p style={{ '--n': hari.length } as CSSProperties}>{[...hari].map((x, i) => <b key={`${i}${x}`} className={`tk-angka tk-angka-${i % 4}`}>{x}</b>)}</p>
          <span>hari lagi</span>
          <ul>{kecil.map(([a, n], i) => <li key={n}><b key={a} className={`tk-kecil tk-angka-${i + 1}`}>{a}</b><span>{n}</span></li>)}</ul>
        </div>
      </Kertas>
    </>
  );
}
