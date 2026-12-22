import type { ReactNode } from 'react';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Kerangka from './popup-jawa/kerangka';
import Lembar from './popup-jawa/halaman';
import Kutipan from './popup-jawa/kutipan';
import Mempelai from './popup-jawa/mempelai';
import Acara from './popup-jawa/acara';
import Kisah from './popup-jawa/kisah';
import Galeri from './popup-jawa/galeri';
import Ucapan from './popup-jawa/ucapan';
import Rsvp from './popup-jawa/rsvp';
import Kado from './popup-jawa/kado';
import Penutup from './popup-jawa/penutup';
import { labelLembar, romawi } from './popup-jawa/format';
import { susun } from './popup-jawa/susun';
import './popup-jawa/dasar.css';
import './popup-jawa/sampul.css';
import './popup-jawa/diorama.css';
import './popup-jawa/halaman.css';
import './popup-jawa/bagian-acara.css';
import './popup-jawa/bagian-galeri.css';
import './popup-jawa/bagian-ucapan.css';
import './popup-jawa/bagian-form.css';
import './popup-jawa/bagian-kado.css';
import './popup-jawa/bagian-penutup.css';
import './popup-jawa/bagian-lain.css';

/* Template 8: Pop-up Jawa.

   Amplop "Kepada Yth." bersegel lilin dibuka jadi diorama cat air (langit, sawah, pendopo, pengantin
   Jawa, bunga depan) yang naik lapis demi lapis seperti buku pop-up; tiap bagian berikutnya adalah
   lembar yang terbuka saat digulir. Ilustrasi dan font dipakai dari /popup-jawa/ (berkas demo mandiri).
   Musik memakai <audio> dari tautan musik undangan; bila tidak ada, gamelan sintesis Web Audio.
   Semua gaya di bawah akar `.pj-akar`. Bagian yang datanya kosong tidak dirender. */

type Isi = { kunci: string; judul?: string; aria?: string; isi: ReactNode };

export default function TemplatePopupJawa(props: UndanganProps) {
  const d = susun(props);
  const halaman: Isi[] = [];
  if (d.kutipan) halaman.push({ kunci: 'kutipan', aria: 'Kutipan', isi: <Kutipan d={d.kutipan} /> });
  halaman.push({ kunci: 'mempelai', judul: 'Mempelai', isi: <Mempelai orang={d.mempelai} /> });
  if (d.acara) halaman.push({ kunci: 'acara', judul: 'Hari Bahagia', isi: <Acara d={d.acara} /> });
  if (d.kisah.length > 0) halaman.push({ kunci: 'kisah', judul: 'Kisah Kami', isi: <Kisah kisah={d.kisah} /> });
  if (d.galeri.length > 0) halaman.push({ kunci: 'galeri', judul: 'Kenangan', isi: <Galeri foto={d.galeri} /> });
  if (d.ucapan) halaman.push({ kunci: 'doa', judul: 'Taburan Doa', isi: <Ucapan d={d.ucapan} /> });
  if (d.rsvp) halaman.push({ kunci: 'rsvp', judul: 'Konfirmasi Hadir', isi: <Rsvp d={d.rsvp} /> });
  if (d.kado) halaman.push({ kunci: 'kado', judul: 'Tanda Kasih', isi: <Kado d={d.kado} /> });
  halaman.push({ kunci: 'penutup', judul: 'Matur Nuwun', isi: <Penutup d={d.penutup} /> });

  return (
    <Kerangka
      sampul={d.sampul} judul={d.judul} tujuan={`pj-hal-${halaman[0].kunci}`} musik={props.tautan.musik}
      ariaUtama={`Undangan ${d.judul.nama1} & ${d.judul.nama2}`}
    >
      {halaman.map((h, i) => (
        <Lembar
          key={h.kunci} kunci={h.kunci} nomor={romawi(i + 1)} judul={h.judul} aria={h.aria}
          label={h.judul ? labelLembar(i, i === halaman.length - 1) : undefined}
        >
          {h.isi}
        </Lembar>
      ))}
    </Kerangka>
  );
}

export const entriPopupJawa: EntriTemplate = {
  kode: 'popup-jawa',
  nama: 'Pop-up Jawa',
  Komponen: TemplatePopupJawa,
};
daftarkanTemplate(entriPopupJawa);
