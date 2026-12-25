'use client';

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';

/** Angka cantingan: dua garis luar dan isen di dalamnya. */
const Angka = ({ t }: { t: string }) => <span className="bb-angka" aria-hidden="true">{[...t].map((x, i) => <b key={`${i}${x}`} data-n={x}><i>{x}</i></b>)}</span>;

export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <div className="bb-mori bb-merah"><p className="bb-tiba-hari">Hari bahagia sudah tiba</p></div>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <div className="bb-mori bb-biru bb-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
      <div className="bb-hari"><Angka t={sisa ? String(sisa.hari) : '--'} /><p>hari lagi</p></div>
      <ul>{kecil.map(([t, nama]) => <li key={nama}><Angka t={t} /><span>{nama}</span></li>)}</ul>
    </div>
  );
}
