'use client';

import { useState } from 'react';
import { buatIcs } from '../tiket-konser/format';
import { namaBerkas } from '../surat-cinta/format';
import { unduhBerkas } from '../surat-cinta/bagikan';
import type { DataSesi } from '../popup-jawa/tipe';

/* Simpan satu sesi ke kalender (berkas .ics). Kelas CSS bisa diganti karena dipakai juga oleh template Jawa. */
export default function TombolKalender({ s, kelas = 'bk-tautan', kelasGalat = 'bk-status bk-galat' }: { s: DataSesi; kelas?: string; kelasGalat?: string }) {
  const [galat, setGalat] = useState(false);
  const unduh = () => {
    const ics = buatIcs(s.judulKalender, s.mulaiIso, s.lokasi, s.deskripsiKalender);
    setGalat(!ics);
    if (!ics) return;
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    unduhBerkas(url, `${namaBerkas(s.judulKalender)}.ics`);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  return (
    <>
      <button className={kelas} type="button" onClick={unduh}>Simpan ke kalender</button>
      {galat ? <p className={kelasGalat} role="status">Tanggal sesi belum bisa dibaca.</p> : null}
    </>
  );
}
