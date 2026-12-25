'use client';

import type { CSSProperties } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';

const MOTIF = ['sepatu', 'cempaka', 'bakung'];
/** Angka cetak balok: bidang warnanya sedikit meleset, garisnya berisi motif kertas dinding. */
const Angka = ({ t, m }: { t: string; m: number }) => <span className="db-angka" aria-hidden="true" style={{ '--motif': `var(--d-${MOTIF[m]})` } as CSSProperties}>{[...t].map((x, i) => <b key={`${i}${x}`} data-n={x}>{x}</b>)}</span>;

export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <div className="db-contoh db-zaitun"><p className="db-tiba-hari">Hari bahagia sudah tiba</p></div>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <div className="db-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
      <div className="db-contoh db-zaitun db-hari"><Angka t={sisa ? String(sisa.hari) : '--'} m={0} /><p>hari lagi</p></div>
      <ul>{kecil.map(([t, nama], i) => <li key={nama} className="db-contoh db-polos"><Angka t={t} m={i === 1 ? 2 : 1} /><span>{nama}</span></li>)}</ul>
    </div>
  );
}
