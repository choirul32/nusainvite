'use client';

import { useState } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { Lantai } from './lantai';

/** Satu angka lipat. Saat berganti, belahan atasnya jatuh menutup yang lama. */
function Kartu({ n }: { n: string }) {
  const [s, setS] = useState({ kini: n, lalu: n });
  if (s.kini !== n) setS({ kini: n, lalu: s.kini });
  return (
    <span className="me-kartu">
      <i>{s.kini}</i><i>{s.lalu}</i>
      {s.kini === s.lalu ? null : <><i key={`${s.kini}a`}>{s.lalu}</i><i key={`${s.kini}b`}>{s.kini}</i></>}
    </span>
  );
}
const Baris = ({ t }: { t: string }) => <span className="me-angka" aria-hidden="true">{[...t].map((x, i) => <Kartu key={t.length - i} n={x} />)}</span>;

export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <Lantai pintu="panah">
      {sudahTiba(sisa) ? <p className="me-hitung me-tiba-hari">Hari bahagia sudah tiba</p> : (
        <div className="me-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
          <p><Baris t={sisa ? String(sisa.hari) : '--'} /><span>hari lagi</span></p>
          <ul>{kecil.map(([t, nama]) => <li key={nama}><Baris t={t} /><span>{nama}</span></li>)}</ul>
        </div>
      )}
    </Lantai>
  );
}
