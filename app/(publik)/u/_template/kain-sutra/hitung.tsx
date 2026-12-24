'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';

/* Angka hari sebesar layar, dan enam puluh mutiara yang membentuk tepi renda runcing: tiap detik satu mutiara berkilau. */
const N = 60;
const UNTAI = Array.from({ length: N }, (_, i) => { const x = i / (N - 1); const g = (x * 5) % 1; return { left: `${x * 100}%`, top: `${(i === N - 1 ? 0 : g < 0.5 ? g * 2 : 2 - g * 2) * 100}%` } as CSSProperties; });

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul ks-tiba">Hari bahagia sudah tiba</h2>;
  const isi = sisa ? 60 - sisa.detik : 0;
  return (
    <>
      <h2 className="ad-m ks-menuju">Menuju {label}</h2>
      <div className="ks-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <p className="ks-hari ad-m"><b>{sisa ? sisa.hari : '––'}</b><span>hari lagi</span></p>
        <ul className="ad-m">{([['jam', sisa?.jam], ['menit', sisa?.menit], ['detik', sisa?.detik]] as const).map(([n, v]) => <li key={n}><b>{v === undefined ? '––' : dua(v)}</b><span>{n}</span></li>)}</ul>
        <div className="ks-untai" aria-hidden="true">{UNTAI.map((s, i) => <i key={i} className={i < isi ? (i === isi - 1 ? 'ks-kini' : 'ks-lewat') : undefined} style={s} />)}</div>
      </div>
    </>
  );
}
