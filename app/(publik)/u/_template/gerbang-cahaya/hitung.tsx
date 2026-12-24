'use client';

import type { CSSProperties } from 'react';
import { sudahTiba, useHitung } from '../adat/pakai-hitung';
import { bintangGaris, bintang } from './pola';

/** Putus-putus: `n` ubin menyala dari `total`, sisanya kosong. */
const isi = (n: number, total: number, celah: number) => (n <= 0 ? `0 ${total}` : `${Array(n).fill(`${1 - celah} ${celah}`).join(' ')} 0 ${total}`);
const RODA = [{ r: 92, l: 9, n: 60, c: 0.24, k: 'detik' }, { r: 79, l: 10, n: 60, c: 0.22, k: 'menit' }, { r: 64, l: 13, n: 24, c: 0.13, k: 'jam' }] as const;

/** Hitung mundur: tiga lingkar ubin. Tiap detik satu ubin terisi; lingkar penuh mengisi satu ubin di lingkar berikutnya. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const s = useHitung(target);
  if (sudahTiba(s)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const penuh = { detik: s ? 60 - s.detik : 0, menit: s ? 59 - s.menit : 0, jam: s ? 23 - s.jam : 0 };
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className="gc-hitung" role="timer" aria-live="off" aria-label={s ? `${s.hari} hari ${s.jam} jam ${s.menit} menit lagi` : 'Menghitung waktu'}>
        <svg viewBox="-112 -112 224 224" aria-hidden="true">
          <path d={bintangGaris(8, 2, 111)} fill="#1f4f9a" /><path d={bintangGaris(8, 2, 111)} fill="none" stroke="#e9c579" strokeWidth="2" />
          <circle r="101" fill="#fdf8ea" stroke="#b98a34" strokeWidth="2.4" />
          {RODA.map((r) => (
            <g key={r.k} className={`gc-roda gc-${r.k}`} fill="none" strokeWidth={r.l} transform="rotate(-90)">
              <circle r={r.r} pathLength={r.n} strokeDasharray={`${1 - r.c} ${r.c}`} className="gc-kosong" />
              <circle r={r.r} pathLength={r.n} strokeDasharray={isi(penuh[r.k], r.n, r.c)} />
            </g>
          ))}
          <path d={bintang(12, 54, 46)} fill="#0e5a46" stroke="#e9c579" strokeWidth="2" />
        </svg>
        <p><b style={{ '--p': String(s?.hari ?? 0).length } as CSSProperties}>{s ? s.hari : '··'}</b><span>hari lagi</span></p>
      </div>
      <ul className="gc-sisa">{(['jam', 'menit', 'detik'] as const).map((k) => <li key={k} className={`gc-${k}`}><b>{s ? s[k] : '··'}</b> {k}</li>)}</ul>
    </>
  );
}
