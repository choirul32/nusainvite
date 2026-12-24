'use client';

import { useEffect, useRef } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { kurangiGerak } from '../popup-jawa/gerak';
import Kejar from './kejar';
import Tokoh from './tokoh';

/* Angka 5x7 dari bohlam: tiap angka tujuh baris, tiap baris lima bit. */
const ANGKA: Record<string, number[]> = {
  0: [14, 17, 17, 17, 17, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [30, 1, 1, 14, 1, 1, 30], 4: [2, 6, 10, 18, 31, 2, 2],
  5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12], '-': [0, 0, 0, 14, 0, 0, 0],
};
const TERANG = ['#ffd27a', '#ffe9b8', '#ffb48f'];

/** Papan bohlam. Hanya bohlam yang berganti keadaan yang digambar ulang. */
function Papan({ teks, warna }: { teks: string; warna: number }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const papan = useRef({ kini: [] as number[], tuju: [] as number[], bingkai: 0 });
  const kolom = teks.length * 6 - 1;
  useEffect(() => {
    const el = kanvas.current;
    const c = el?.getContext('2d');
    const p = papan.current;
    if (!el || !c) return;
    const S = 26;
    if (el.width !== kolom * S) { el.width = kolom * S; el.height = 7 * S; p.kini = Array(kolom * 7).fill(-1); }
    p.tuju = Array.from({ length: kolom * 7 }, (_, i) => { const x = i % kolom; const b = ANGKA[teks[Math.floor(x / 6)]]?.[Math.floor(i / kolom)] ?? 0; return x % 6 < 5 && (b >> (4 - (x % 6))) & 1 ? 1 : 0; });
    const lompat = kurangiGerak();
    const langkah = () => {
      let berubah = false;
      for (let i = 0; i < p.tuju.length; i++) {
        const t = p.tuju[i];
        let v = p.kini[i];
        if (v === t) continue;
        v = lompat || v < 0 ? t : t > v ? Math.min(1, v + 0.22) : Math.max(0, v - 0.09);
        p.kini[i] = v; berubah = true;
        const [x, y] = [(i % kolom) * S + S / 2, Math.floor(i / kolom) * S + S / 2];
        c.clearRect(x - S / 2, y - S / 2, S, S);
        c.globalAlpha = 1; c.fillStyle = '#3a1d3f'; c.beginPath(); c.arc(x, y, S * 0.36, 0, 6.3); c.fill();
        c.globalAlpha = v; c.fillStyle = TERANG[warna]; c.beginPath(); c.arc(x, y, S * 0.44, 0, 6.3); c.fill();
        c.fillStyle = '#fffbe9'; c.beginPath(); c.arc(x, y, S * 0.24, 0, 6.3); c.fill();
      }
      p.bingkai = berubah ? requestAnimationFrame(langkah) : 0;
    };
    cancelAnimationFrame(p.bingkai);
    p.bingkai = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(p.bingkai);
  }, [teks, kolom, warna]);
  return <canvas ref={kanvas} aria-hidden="true" style={{ aspectRatio: `${kolom} / 7` }} />;
}

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const kecil: [string, string, number][] = [[sisa ? dua(sisa.jam) : '--', 'jam', 1], [sisa ? dua(sisa.menit) : '--', 'menit', 1], [sisa ? dua(sisa.detik) : '--', 'detik', 2]];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className="pm-papan" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <Kejar />
        <p className="pm-hari"><Papan teks={sisa ? String(sisa.hari) : '--'} warna={0} /><span>hari lagi</span></p>
        <ul>{kecil.map(([t, nama, w]) => <li key={nama}><Papan teks={t} warna={w} /><span>{nama}</span></li>)}</ul>
      </div>
      <Tokoh siapa="pesulap" />
    </>
  );
}
