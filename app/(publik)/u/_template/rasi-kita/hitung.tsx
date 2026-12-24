'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { kurangiGerak } from '../popup-jawa/gerak';
import { angka } from './huruf';
import { DELAPAN, EMPAT } from './rasi';

/** Satu angka dari delapan bintang. Saat angkanya berganti, bintangnya meluncur ke letak baru. */
function Angka({ h }: { h: string }) {
  const garis = useRef<SVGPolylineElement>(null);
  const bt = useRef<(SVGGElement | null)[]>([]);
  /* Letak pertama ditulis di HTML server; sesudahnya hanya efek di bawah yang mengubahnya. */
  const [mula] = useState(() => angka(h));
  const kini = useRef(mula);
  useEffect(() => {
    const tuju = angka(h);
    const awal = kini.current;
    const pasang = (p: number) => {
      const e = 1 - (1 - p) ** 3;
      kini.current = tuju.map(([x, y], i) => [awal[i][0] + (x - awal[i][0]) * e, awal[i][1] + (y - awal[i][1]) * e]);
      garis.current?.setAttribute('points', kini.current.map((t) => t.map((v) => v.toFixed(2)).join(' ')).join(' '));
      kini.current.forEach(([x, y], i) => bt.current[i]?.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`));
    };
    if (kurangiGerak()) { pasang(1); return; }
    let bingkai = 0;
    const t0 = performance.now();
    const langkah = (t: number) => { const p = Math.min(1, Math.max(0, (t - t0) / 480)); pasang(p); if (p < 1) bingkai = requestAnimationFrame(langkah); };
    if (awal.some((a, i) => a[0] !== tuju[i][0] || a[1] !== tuju[i][1])) bingkai = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(bingkai);
  }, [h]);
  return (
    <svg viewBox="-0.9 -0.9 5.8 7.8" aria-hidden="true">
      <polyline ref={garis} points={mula.map((t) => t.join(' ')).join(' ')} />
      {mula.map(([x, y], i) => <g key={i} ref={(e) => { bt.current[i] = e; }} transform={`translate(${x} ${y})`}><path d={i % 2 ? EMPAT : DELAPAN} transform={`scale(${i % 2 ? 0.62 : 0.8})`} /></g>)}
    </svg>
  );
}
const Deret = ({ teks }: { teks: string }) => <b style={{ '--d': teks.length } as CSSProperties}>{[...teks].map((h, i) => <Angka key={teks.length - i} h={h} />)}</b>;

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className="rk-hitung ad-m" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <p className="rk-hari"><Deret teks={sisa ? String(sisa.hari) : '--'} /><span>hari lagi</span></p>
        <ul>{kecil.map(([t, n]) => <li key={n}><Deret teks={t} /><span>{n}</span></li>)}</ul>
      </div>
    </>
  );
}
