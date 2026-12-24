'use client';

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { Lampu } from './hiasan';
import { Petugas } from './hidup';

/** Angka tempel yang diganti: angka baru turun menutup yang lama. */
const Angka = ({ teks }: { teks: string }) => <b aria-hidden="true">{[...teks].map((x, i) => <span key={`${i}${x}`}>{x}</span>)}</b>;

/** Kanopi gedung bioskop berlampu persegi. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <div className="mp-kanopi">
      <i className="mp-mahkota" aria-hidden="true" />
      <div className="mp-papan">
        <Lampu jarak={18} />
        <h2 className="ad-m">{label} tayang dalam</h2>
        <div role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
          <p className="mp-hari"><Angka teks={sisa ? String(sisa.hari) : '--'} /><span>hari</span></p>
          <ul>{kecil.map(([t, nama]) => <li key={nama}><Angka teks={t} /><span>{nama}</span></li>)}</ul>
        </div>
      </div>
      <i className="mp-bawah" aria-hidden="true" />
      <Petugas />
    </div>
  );
}
