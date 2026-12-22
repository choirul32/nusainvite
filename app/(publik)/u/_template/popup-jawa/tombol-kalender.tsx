'use client';

import { useState } from 'react';
import { buatIcs } from '../tiket-konser/format';
import { namaBerkas } from '../surat-cinta/format';
import { unduhBerkas } from '../surat-cinta/bagikan';
import type { DataSesi } from './tipe';
import { Ikon } from './umum';

/* Simpan satu sesi ke kalender: mengunduh berkas .ics (jam selesai = mulai + 2 jam). */

export default function TombolKalender({ s }: { s: DataSesi }) {
  const [galat, setGalat] = useState('');
  const unduh = () => {
    const ics = buatIcs(s.judulKalender, s.mulaiIso, s.lokasi, s.deskripsiKalender);
    if (!ics) { setGalat('Tanggal sesi belum bisa dibaca.'); return; }
    setGalat('');
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    unduhBerkas(url, `${namaBerkas(s.judulKalender)}.ics`);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  return (
    <>
      <button className="pj-tombol" type="button" onClick={unduh}><Ikon id="kal" />Simpan ke kalender</button>
      {galat ? <p className="pj-status pj-galat" role="status">{galat}</p> : null}
    </>
  );
}
