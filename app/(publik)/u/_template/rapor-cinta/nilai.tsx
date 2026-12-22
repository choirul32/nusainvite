'use client';

import Link from 'next/link';
import type { DataPenutup } from '../popup-jawa/tipe';
import { useRapor } from './konteks';
import { Halaman, Stabilo } from './umum';

/* Nilai akhir + cap NAIK KELAS. Baris "Kehadiran Anda" terisi setelah tamu mengumpulkan absen.
   Tombol bagikan dari demo sengaja tidak ada: tautan tamu berisi token pribadi. */

export default function Nilai({ d }: { d: DataPenutup }) {
  const { hadir } = useRapor();
  return (
    <>
      <Halaman id="nilai" label="Nilai Rapor" judul={<>Nilai <Stabilo>akhir</Stabilo></>}>
        <table className="rc-nilai">
          <tbody>
            <tr><td>Kesabaran</td><td>A</td></tr>
            <tr><td>Saling mengalah</td><td>A</td></tr>
            <tr><td>Kerja sama kelompok</td><td>A+</td></tr>
            <tr><td>Kehadiran Anda</td><td>{hadir === 'hadir' ? 'A+' : hadir === 'tidak' ? 'Izin' : '?'}</td></tr>
          </tbody>
        </table>
        <div className="rc-lulus rc-muncul">
          <p className="rc-cap-lulus">NAIK KELAS</p>
          <p className="rc-naik">Resmi naik kelas menjadi teman seumur hidup.</p>
          <p>{d.kalimat}</p>
          <p className="rc-pasangan">{d.pasangan}</p>
        </div>
      </Halaman>
      <p className="rc-kredit">Undangan digital oleh Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></p>
    </>
  );
}
