'use client';

import { buatIcs } from '../tiket-konser/format';
import { namaBerkas } from '../surat-cinta/format';
import { unduhBerkas } from '../surat-cinta/bagikan';
import type { DataSesi } from '../popup-jawa/tipe';
import { useDiorama } from './konteks';

/* Simpan satu sesi ke kalender: mengunduh berkas .ics (jam selesai = mulai + 2 jam). */

export default function TombolKalender({ s }: { s: DataSesi }) {
  const { toast } = useDiorama();
  const unduh = () => {
    const ics = buatIcs(s.judulKalender, s.mulaiIso, s.lokasi, s.deskripsiKalender);
    if (!ics) { toast('Tanggal belum bisa dibaca'); return; }
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    unduhBerkas(url, `${namaBerkas(s.judulKalender)}.ics`);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    toast(`Jadwal ${s.nama} diunduh`);
  };
  return <button className="dk-tombol" type="button" onClick={unduh}>Simpan Tanggal</button>;
}
