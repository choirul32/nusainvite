import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Kerangka from './tiket-konser/kerangka';
import { Tiket } from './tiket-konser/tiket';
import { Headliner } from './tiket-konser/headliner';
import Setlist from './tiket-konser/setlist';
import Kisah from './tiket-konser/kisah';
import Merch from './tiket-konser/merch';
import Rsvp from './tiket-konser/rsvp';
import { susun } from './tiket-konser/susun';
import './tiket-konser/dasar.css';
import './tiket-konser/sampul.css';
import './tiket-konser/bagian.css';
import './tiket-konser/bagian-lanjut.css';
import './tiket-konser/interaksi.css';
import './tiket-konser/efek.css';
import './tiket-konser/encore.css';

/* Template 5: Tiket Konser.

   Undangan sebagai tiket konser: sampul tirai panggung dengan tiket yang disobek, lalu halaman
   SCROLL (bukan geser per layar) dengan dock navigasi. Tiap bagian punya "babak" dan lampu
   panggung sendiri. Musik memakai <audio> dari tautan musik undangan; efek suara pendek
   (sobekan, tik, sorak, flash) disintesis Web Audio. Semua gaya di bawah akar `.tk-akar`.

   Bagian yang datanya kosong (jadwal, kisah/galeri, hadiah) tidak dirender, termasuk tombol dock-nya. */

export default function TemplateTiketKonser(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  return (
    <Kerangka sampul={d.sampul} dock={d.dock} musik={props.tautan.musik} awalCek={d.cekAwal}>
      <Tiket d={d.tiket} />
      <Headliner orang={d.orang} />
      {d.trek.length > 0 ? (
        <Setlist trek={d.trek} mapsUrl={a.mapsUrl} liveUrl={a.liveUrl} catatan={d.catatan} namaPasangan={d.namaPasangan} />
      ) : null}
      {d.babak.length > 0 || d.galeri.length > 0 ? <Kisah babak={d.babak} galeri={d.galeri} /> : null}
      {d.merch ? <Merch d={d.merch} /> : null}
      {d.rsvp ? <Rsvp d={d.rsvp} /> : null}
    </Kerangka>
  );
}

export const entriTiketKonser: EntriTemplate = {
  kode: 'tiket-konser',
  nama: 'Tiket Konser',
  Komponen: TemplateTiketKonser,
};
daftarkanTemplate(entriTiketKonser);
