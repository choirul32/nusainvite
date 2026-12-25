'use client';

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import Lukisan from './lukisan';

/** Hari tersisa bersepuh emas di bidang gelap lukisan; jam, menit, dan detik di label bawahnya. */
export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <Lukisan kode="biru" kupu="capung"><div className="ll-hari"><p>Hari bahagia sudah tiba</p></div></Lukisan>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <div role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
      <Lukisan kode="biru" kupu="capung"><div className="ll-hari"><b data-t={sisa ? sisa.hari : '--'}>{sisa ? sisa.hari : '--'}</b><p>hari lagi</p></div></Lukisan>
      <div className="ll-label ll-jam"><ul className="ll-isi">{kecil.map(([t, nama]) => <li key={nama}><b>{t}</b><span>{nama}</span></li>)}</ul></div>
    </div>
  );
}
