import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Kerangka from './surat-cinta/kerangka';
import Simbol from './surat-cinta/simbol';
import Kop from './surat-cinta/kop';
import Kutipan from './surat-cinta/kutipan';
import Hitung from './surat-cinta/hitung';
import Mempelai from './surat-cinta/mempelai';
import Waktu from './surat-cinta/waktu';
import Dresscode from './surat-cinta/dresscode';
import Kisah from './surat-cinta/kisah';
import Galeri from './surat-cinta/galeri';
import Rsvp from './surat-cinta/rsvp';
import Amplop from './surat-cinta/amplop';
import Ucapan from './surat-cinta/ucapan';
import Penutup from './surat-cinta/penutup';
import { susun } from './surat-cinta/susun';
import './surat-cinta/dasar.css';
import './surat-cinta/sampul.css';
import './surat-cinta/kertas.css';
import './surat-cinta/bagian-awal.css';
import './surat-cinta/bagian-acara.css';
import './surat-cinta/bagian-kisah.css';
import './surat-cinta/bagian-rsvp.css';
import './surat-cinta/bagian-akhir.css';
import './surat-cinta/modal.css';

/* Template 6: Surat Cinta.

   Undangan sebagai surat fisik: amplop bersegel lilin dibuka jadi bundel kertas bertumpuk di meja
   (kop dengan stiker pengantin, perkamen, kalender sobek, polaroid, kartu pos + perangko, kain dijemur,
   surat berpita, foto berserak, balasan surat, amplop beludru, papan gabus, penutup bertanda tangan).
   Musik memakai <audio> dari tautan musik undangan; efek suara pendek disintesis Web Audio.
   Semua gaya di bawah akar `.sc-akar`. Bagian yang datanya kosong tidak dirender. */

export default function TemplateSuratCinta(props: UndanganProps) {
  const d = susun(props);
  return (
    <Kerangka
      sampul={d.sampul} musik={props.tautan.musik} judulBagikan={d.judulBagikan}
      simbol={<Simbol {...d.simbol} />}
    >
      <Kop d={d.kop} />
      <Kutipan d={d.kutipan} />
      {d.hitung ? <Hitung d={d.hitung} /> : null}
      <Mempelai orang={d.mempelai} />
      {d.waktu ? <Waktu d={d.waktu} /> : null}
      {d.dresscode ? <Dresscode d={d.dresscode} /> : null}
      {d.kisah.length > 0 ? <Kisah kisah={d.kisah} /> : null}
      {d.galeri ? <Galeri d={d.galeri} /> : null}
      {d.rsvp ? <Rsvp d={d.rsvp} /> : null}
      {d.amplop ? <Amplop d={d.amplop} /> : null}
      {d.ucapan ? <Ucapan d={d.ucapan} /> : null}
      <Penutup d={d.penutup} />
    </Kerangka>
  );
}

export const entriSuratCinta: EntriTemplate = {
  kode: 'surat-cinta',
  nama: 'Surat Cinta',
  Komponen: TemplateSuratCinta,
};
daftarkanTemplate(entriSuratCinta);
