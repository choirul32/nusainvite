'use client';

import { useEffect, useState } from 'react';

/* Hitung mundur ke sesi terdekat yang masih di depan. Nilai awal 0 dan baru diisi di effect
   (tanpa Date.now() saat render) supaya HTML server dan klien sama. Bila semua sesi sudah lewat
   menurut `sekarangIso`, langsung menampilkan ucapan terima kasih. */

type Sisa = { h: number; j: number; m: number; d: number };

function berikutnya(mulai: number[], kini: number): number | null {
  return mulai.filter((t) => Number.isFinite(t) && t > kini).sort((a, b) => a - b)[0] ?? null;
}

function pecah(ms: number): Sisa {
  let s = Math.floor(ms / 1000);
  const h = Math.floor(s / 86400); s -= h * 86400;
  const j = Math.floor(s / 3600); s -= j * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  return { h, j, m, d: s };
}

type Props = { mulai: string[]; sekarangIso: string; teksSelesai?: string };

export default function Hitung({ mulai, sekarangIso, teksSelesai = 'Acara telah berlangsung. Matur nuwun atas doa restunya.' }: Props) {
  const [selesai, setSelesai] = useState(() => berikutnya(mulai.map((x) => new Date(x).getTime()), new Date(sekarangIso).getTime()) === null);
  const [sisa, setSisa] = useState<Sisa>({ h: 0, j: 0, m: 0, d: 0 });

  useEffect(() => {
    const waktu = mulai.map((x) => new Date(x).getTime());
    const hitung = (): boolean => {
      const kini = Date.now();
      const depan = berikutnya(waktu, kini);
      if (depan === null) { setSelesai(true); return false; }
      setSelesai(false);
      setSisa(pecah(depan - kini));
      return true;
    };
    if (!hitung()) return;
    const iv = setInterval(() => { if (!hitung()) clearInterval(iv); }, 1000);
    return () => clearInterval(iv);
  }, [mulai]);

  if (selesai) return <p className="pj-selesai">{teksSelesai}</p>;
  const sel: [string, number][] = [['Hari', sisa.h], ['Jam', sisa.j], ['Menit', sisa.m], ['Detik', sisa.d]];
  return (
    <div className="pj-hitung pj-pop" style={{ ['--d' as string]: 0 }} role="timer" aria-label="Hitung mundur menuju acara">
      {sel.map(([label, nilai]) => <div key={label}><b>{nilai}</b><span>{label}</span></div>)}
    </div>
  );
}
