'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';

/* Hitung mundur di kalender sobek: beberapa lembar tersobek saat bagian terlihat, lalu tiap angka yang
   berganti menjatuhkan lembar lamanya. */

function Blok({ angka, lalu, nama }: { angka: string; lalu: string; nama: string }) {
  return (
    <div className="pp-blok">
      <div><b>{angka}</b><i key={angka} aria-hidden="true">{lalu}</i></div>
      <span>{nama}</span>
    </div>
  );
}

export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const s = sisa ?? { hari: 0, jam: 0, menit: 0, detik: 0 };
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className={sisa ? 'pp-almanak' : 'pp-almanak pp-kosong'} role="timer" aria-live="off" aria-label={`${s.hari} hari lagi`}>
        <div className="pp-kalender">
          <div className="pp-lembar"><small>Tinggal</small><b>{s.hari}</b><small>hari lagi</small></div>
          {[0, 1, 2, 3, 4].map((n) => <div key={n} className="pp-lembar pp-sobek" style={{ '--n': 4 - n } as CSSProperties} aria-hidden="true"><small>Tinggal</small><b>{s.hari + n + 1}</b><small>hari lagi</small></div>)}
        </div>
        <div className="pp-jam-sisa">
          <Blok angka={dua(s.jam)} lalu={dua((s.jam + 1) % 24)} nama="jam" />
          <Blok angka={dua(s.menit)} lalu={dua((s.menit + 1) % 60)} nama="menit" />
          <Blok angka={dua(s.detik)} lalu={dua((s.detik + 1) % 60)} nama="detik" />
        </div>
      </div>
    </>
  );
}
