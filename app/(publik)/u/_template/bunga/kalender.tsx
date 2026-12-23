'use client';

import { useState } from 'react';
import { buatIcs } from '../tiket-konser/format';
import { namaBerkas } from '../surat-cinta/format';
import { unduhBerkas } from '../surat-cinta/bagikan';
import type { DataSesi } from '../popup-jawa/tipe';

/* Simpan satu sesi ke kalender (berkas .ics). */
export default function TombolKalender({ s }: { s: DataSesi }) {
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
      <button className="bk-tautan" type="button" onClick={unduh}>Simpan ke kalender</button>
      {galat ? <p className="bk-status bk-galat" role="status">Tanggal sesi belum bisa dibaca.</p> : null}
    </>
  );
}
