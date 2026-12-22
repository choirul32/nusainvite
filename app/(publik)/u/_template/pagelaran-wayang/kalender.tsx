'use client';

import { useState } from 'react';
import { buatIcs } from '../tiket-konser/format';
import { namaBerkas } from '../surat-cinta/format';
import { unduhBerkas } from '../surat-cinta/bagikan';
import type { DataSesi } from '../popup-jawa/tipe';

/* Simpan satu sesi ke kalender: mengunduh berkas .ics (jam selesai = mulai + 2 jam). */

export default function TombolKalender({ s, label = 'Simpan tanggal' }: { s: DataSesi; label?: string }) {
  const [galat, setGalat] = useState('');
  const unduh = () => {
    const ics = buatIcs(s.judulKalender, s.mulaiIso, s.lokasi, s.deskripsiKalender);
    if (!ics) { setGalat('Tanggal belum bisa dibaca.'); return; }
    setGalat('');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    unduhBerkas(url, `${namaBerkas(s.judulKalender)}.ics`);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  return (
    <>
      <button className="pw-tbl" type="button" onClick={unduh}>{label}</button>
      {galat ? <p className="pw-galat" role="status">{galat}</p> : null}
    </>
  );
}
