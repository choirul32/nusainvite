'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';

/* Hitung mundur di kompas: empat angka di empat mata angin, jarumnya berdetak tiap detik. */
const GARIS = Array.from({ length: 60 }, (_, i) => i);

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const s = sisa ?? { hari: 0, jam: 0, menit: 0, detik: 0 };
  const isi = [[String(s.hari), 'hari'], [dua(s.jam), 'jam'], [dua(s.menit), 'menit'], [dua(s.detik), 'detik']];
  /* Sudut jarum terus bertambah (detik berkurang), jadi tidak pernah memutar balik di pergantian menit. */
  const sudut = -((s.hari * 86400 + s.jam * 3600 + s.menit * 60 + s.detik) % 86400) * 6;
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className={`pn-kompas${sisa ? '' : ' pn-kosong'}`} role="timer" aria-live="off" aria-label={`${s.hari} hari lagi`}>
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="194" fill="#fff3d6" stroke="#8a4b1c" strokeWidth="8" />
          <circle cx="200" cy="200" r="178" fill="none" stroke="#e9a63c" strokeWidth="3" />
          {GARIS.map((i) => <path key={i} d={`M200 ${i % 5 ? 18 : 12}V${i % 5 ? 26 : 32}`} stroke="#8a4b1c" strokeWidth={i % 5 ? 2 : 4} transform={`rotate(${i * 6} 200 200)`} />)}
          <g className="pn-mawar-angin">
            {[45, 135, 225, 315].map((r) => <path key={r} d="M200 200L188 176L200 96L212 176Z" fill="#7d3aa8" opacity=".5" transform={`rotate(${r} 200 200)`} />)}
            {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r} 200 200)`}><path d="M200 200L184 170L200 116Z" fill="#d42a78" /><path d="M200 200L216 170L200 116Z" fill="#f2803a" /></g>)}
          </g>
          <g className="pn-jarum" style={{ '--sudut': `${sudut}deg` } as CSSProperties}><path d="M200 74L209 200L200 252L191 200Z" fill="#0d6b5c" stroke="#fff3d6" strokeWidth="3" strokeLinejoin="round" /></g>
          <circle cx="200" cy="200" r="13" fill="#e9a63c" stroke="#8a4b1c" strokeWidth="4" />
        </svg>
        {isi.map(([angka, nama], i) => <p key={nama} className={`pn-arah pn-arah-${i + 1}`}><b>{angka}</b><span>{nama}</span></p>)}
      </div>
    </>
  );
}
