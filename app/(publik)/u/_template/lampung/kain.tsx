'use client';

import { useEffect, useRef, useState } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { simpanGambar } from '../surat-cinta/bagikan';
import { namaBerkas } from '../surat-cinta/format';
import { BARIS_KAIN, gambarKain, KOLOM_KAIN, lukisDasar, susunKainTamu } from './kain-tamu';
import { gambarTusuk } from './sulam';

/* Kain RSVP. `sulam`: 'kosong' = nama tamu belum ada, 'gerak' = disulam bertahap, 'jadi' = langsung ada. */

const U = 8;
const LAMA = 2200;

export default function Kain({ pasangan, tamu, sulam }: { pasangan: string; tamu: string; sulam: 'kosong' | 'gerak' | 'jadi' }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    const c = kanvas.current?.getContext('2d');
    if (!c) return;
    const { dasar, nama } = susunKainTamu(pasangan, tamu);
    lukisDasar(c, dasar, U);
    if (sulam === 'kosong') return;
    if (sulam === 'jadi' || kurangiGerak()) { nama.forEach((t) => gambarTusuk(c, t, U)); return; }
    let bingkai = 0;
    let sudah = 0;
    const awal = performance.now() + 500;
    const langkah = (kini: number) => {
      const sampai = Math.floor(nama.length * Math.min(1, Math.max(0, (kini - awal) / LAMA)));
      for (; sudah < sampai; sudah++) gambarTusuk(c, nama[sudah], U);
      if (sudah < nama.length) bingkai = requestAnimationFrame(langkah);
    };
    bingkai = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(bingkai);
  }, [pasangan, tamu, sulam]);

  const simpan = async () => {
    setGalat('');
    try { await simpanGambar(await gambarKain(pasangan, tamu), `${namaBerkas(`Kain ${pasangan}`)}.png`); }
    catch { setGalat('Gambar belum bisa dibuat. Coba sekali lagi.'); }
  };

  return (
    <div className="lp-kain">
      <canvas
        ref={kanvas} width={KOLOM_KAIN * U} height={BARIS_KAIN * U} role="img"
        aria-label={sulam === 'kosong' ? `Kain tapis bertuliskan ${pasangan}` : `Kain tapis bertuliskan ${pasangan} dan ${tamu}`}
      />
      {sulam === 'kosong' ? null : <button className="lp-tombol" type="button" onClick={simpan}>Simpan kain jadi gambar</button>}
      <p className="lp-status lp-galat" role="alert">{galat}</p>
    </div>
  );
}
