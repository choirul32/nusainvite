'use client';

import { useEffect, useState } from 'react';

/* Hitung mundur ke sesi terdekat yang masih di depan.

   Penting: nilai awal SENGAJA 0 dan baru diisi di effect. Kalau memakai Date.now() saat render,
   server dan klien bisa menghasilkan angka berbeda (selisih detik/ms) sehingga React melaporkan
   hydration mismatch. Dengan mulai dari 0, HTML server stabil dan angka asli muncul segera
   setelah hidrasi — pola yang sama dipakai untuk semua nilai waktu di klien. */
export default function HitungMundur({ target, label }: { target: string; label: string }) {
  const [sisa, setSisa] = useState<number | null>(null);

  useEffect(() => {
    const tujuan = new Date(target).getTime();
    if (!Number.isFinite(tujuan)) return;
    const hitung = () => setSisa(Math.max(0, tujuan - Date.now()));
    hitung();
    const jam = setInterval(hitung, 1000);
    return () => clearInterval(jam);
  }, [target]);

  if (sisa === null) {
    return (
      <p className="bp-ket" style={{ textAlign: 'center', marginBottom: 10 }}>
        Menuju {label}
      </p>
    );
  }

  const hari = Math.floor(sisa / 86_400_000);
  const jamSisa = Math.floor((sisa % 86_400_000) / 3_600_000);
  const menit = Math.floor((sisa % 3_600_000) / 60_000);
  const detik = Math.floor((sisa % 60_000) / 1000);
  const habis = sisa === 0;

  const sel = [
    { angka: hari, label: 'HARI' },
    { angka: jamSisa, label: 'JAM' },
    { angka: menit, label: 'MENIT' },
    { angka: detik, label: 'DETIK' },
  ];

  return (
    <div>
      <p className="bp-ket" style={{ textAlign: 'center', marginBottom: 10 }}>
        {habis ? 'Hari bahagia sudah tiba.' : `Menuju ${label}`}
      </p>
      {!habis ? (
        <div className="bp-hitung" role="timer" aria-live="off">
          {sel.map((s) => (
            <div className="bp-hitung-sel" key={s.label}>
              <div className="bp-hitung-angka">{String(s.angka).padStart(2, '0')}</div>
              <div className="bp-hitung-label">{s.label}</div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
