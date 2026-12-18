'use client';

import Modal from './modal';
import { Ikon } from './umum';
import { buatIcs } from '../tiket-konser/format';
import { namaBerkas, tautanGoogleKalender } from './format';
import { unduhBerkas } from './bagikan';

/* Dialog "Simpan tanggal": tautan Google Calendar atau berkas .ics untuk satu sesi. */

type Props = {
  judul: string;
  ket: string;
  mulaiIso: string;
  lokasi: string;
  deskripsi: string;
  onTutup: () => void;
  onSelesai: (pesan: string) => void;
};

export default function ModalKalender({ judul, ket, mulaiIso, lokasi, deskripsi, onTutup, onSelesai }: Props) {
  const unduhIcs = () => {
    const ics = buatIcs(judul, mulaiIso, lokasi, deskripsi);
    if (!ics) { onSelesai('Tanggal sesi belum bisa dibaca'); onTutup(); return; }
    const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    unduhBerkas(url, `${namaBerkas(judul)}.ics`);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onTutup();
    onSelesai('File kalender diunduh');
  };
  const google = tautanGoogleKalender(judul, mulaiIso, lokasi);
  return (
    <Modal labelledBy="sc-kal-judul" onTutup={onTutup}>
      <div className="sc-modal-kartu">
        <h3 id="sc-kal-judul">Simpan Tanggal</h3>
        <p>{ket}</p>
        <div className="sc-tombol-tumpuk">
          {google ? (
            <a className="sc-btn sc-btn-utama" href={google} target="_blank" rel="noopener noreferrer">
              <Ikon id="kalender" />Google Calendar
            </a>
          ) : null}
          <button className="sc-btn sc-btn-garis" type="button" onClick={unduhIcs}>Unduh .ics (iPhone / Outlook)</button>
          <button className="sc-btn" type="button" style={{ color: 'var(--tinta-2)' }} onClick={onTutup}>Batal</button>
        </div>
      </div>
    </Modal>
  );
}
