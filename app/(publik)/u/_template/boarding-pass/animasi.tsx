'use client';

import { useEffect, useState } from 'react';
import { sisaWaktu } from './ikon';

/* Huruf berputar seperti papan jadwal bandara tiap kali `jalan` menjadi true, lalu
   berhenti di teks aslinya. Pembaca layar selalu mendapat teks asli dari pemanggil. */
export function KodeBerputar({ teks, jalan }: { teks: string; jalan: boolean }) {
  const [acak, setAcak] = useState<string | null>(null);

  useEffect(() => {
    if (!jalan || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const huruf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let langkah = 0;
    const t = setInterval(() => {
      langkah += 1;
      if (langkah > 6 + teks.length * 3) {
        clearInterval(t);
        setAcak(null);
        return;
      }
      setAcak([...teks].map((c, i) => (langkah > 6 + i * 3 ? c : huruf[Math.floor(Math.random() * huruf.length)])).join(''));
    }, 55);
    return () => {
      clearInterval(t);
      setAcak(null);
    };
  }, [teks, jalan]);

  return <span aria-hidden>{acak ?? teks}</span>;
}

/* Hitung mundur split-flap. Key per posisi+nilai membuat hanya digit yang berubah
   yang dianimasikan. Dirender setelah mount supaya server dan klien tidak berbeda. */
export function HitungMundur({ mulai }: { mulai: string[] }) {
  const [sisa, setSisa] = useState<number | null>(null);
  const daftar = mulai.join('|');
  useEffect(() => {
    /* Sesi terdekat yang belum lewat, bukan selalu sesi pertama. */
    const tik = () => setSisa(Math.min(...daftar.split('|').map(sisaWaktu).filter((n) => n > 0)));
    tik();
    const t = setInterval(tik, 1000);
    return () => clearInterval(t);
  }, [daftar]);

  if (sisa === null || !Number.isFinite(sisa)) return null;
  const bagian: [number, string][] = [
    [Math.floor(sisa / 86_400_000), 'Hari'],
    [Math.floor(sisa / 3_600_000) % 24, 'Jam'],
    [Math.floor(sisa / 60_000) % 60, 'Menit'],
    [Math.floor(sisa / 1000) % 60, 'Detik'],
  ];

  return (
    <div className="lv-hitung" role="timer" aria-label="Sisa waktu menuju acara">
      {bagian.map(([n, label]) => (
        <div key={label}>
          <strong>
            {[...String(n).padStart(2, '0')].map((c, i) => <span className="lv-flap" key={`${i}-${c}`}>{c}</span>)}
          </strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}
