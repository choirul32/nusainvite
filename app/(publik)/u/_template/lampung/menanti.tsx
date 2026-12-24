'use client';

import { useEffect, useState } from 'react';
import { motifTeks } from './huruf';
import Sulaman from './sulaman';

/* Hitung mundur dengan angka sulam. Dimulai tanpa angka supaya HTML server dan klien sama. */
export default function Menanti({ target, label }: { target: string; label: string }) {
  const [sisa, setSisa] = useState<number | null>(null);
  useEffect(() => {
    const tujuan = new Date(target).getTime();
    if (!Number.isFinite(tujuan)) return;
    const hitung = () => setSisa(Math.max(0, Math.floor((tujuan - Date.now()) / 1000)));
    hitung();
    const jam = setInterval(hitung, 1000);
    return () => clearInterval(jam);
  }, [target]);

  if (sisa === 0) return <h2>Hari bahagia sudah tiba</h2>;
  const s = sisa ?? 0;
  const hari = Math.floor(s / 86400);
  const bagian: [number, string][] = [[Math.floor(s / 3600) % 24, 'jam'], [Math.floor(s / 60) % 60, 'menit'], [s % 60, 'detik']];
  return (
    <>
      <h2>Menuju {label}</h2>
      <div className={`lp-hitung${sisa === null ? ' lp-kosong' : ''}`} role="timer" aria-live="off" aria-label={`${hari} hari lagi`}>
        <div className="lp-hari"><Sulaman motif={motifTeks(String(hari))} /><span>hari</span></div>
        {bagian.map(([n, nama]) => <div key={nama}><Sulaman motif={motifTeks(String(n).padStart(2, '0'))} /><span>{nama}</span></div>)}
      </div>
    </>
  );
}
