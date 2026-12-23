import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Acara from './diorama-kertas/acara';
import Amplop from './diorama-kertas/amplop';
import BukuDoa from './diorama-kertas/doa';
import Galeri from './diorama-kertas/galeri';
import Kerangka from './diorama-kertas/kerangka';
import Kisah from './diorama-kertas/kisah';
import Paralaks from './diorama-kertas/paralaks';
import Penutup from './diorama-kertas/penutup';
import Rsvp from './diorama-kertas/rsvp';
import { susunDiorama, type InfoBab } from './diorama-kertas/data';
import './diorama-kertas/dasar.css';
import './diorama-kertas/lorong.css';
import './diorama-kertas/halaman.css';
import './diorama-kertas/form.css';
import './diorama-kertas/gerak.css';

/* Template 12: Diorama Kertas.

   Lorong diorama kertas potong 3D: tiap usapan menerbangkan kamera menembus gerbang ke adegan
   berikutnya (sampul, kutipan, mempelai, tanggal), lalu masuk ke halaman undangan berbab lewat tombol
   di adegan terakhir. Adegan dan
   bab yang datanya kosong dilewati. Ilustrasi dan font dari /diorama-kertas/. Semua
   gaya di bawah akar `.dk-akar`. */

export default function TemplateDioramaKertas(props: UndanganProps) {
  const d = susunDiorama(props);
  const isi = (info: InfoBab) => {
    switch (info.kunci) {
      case 'kisah': return <Kisah key="kisah" info={info} momen={d.momen} />;
      case 'acara': return d.acara && <Acara key="acara" info={info} d={d.acara} />;
      case 'galeri': return <Galeri key="galeri" info={info} foto={d.galeri} />;
      case 'rsvp': return d.rsvp && <Rsvp key="rsvp" info={info} d={d.rsvp} />;
      case 'kasih': return d.kado && <Amplop key="kasih" info={info} d={d.kado} />;
      case 'doa': return d.ucapan && <BukuDoa key="doa" info={info} d={d.ucapan} />;
    }
  };
  return (
    <Kerangka
      d={{ adegan: d.adegan, sampul: d.sampul, kutipan: d.kutipan, mempelai: d.mempelai, hariH: d.hariH, acara: d.acara }}
      pasangan={d.penutup.pasangan} musik={props.tautan.musik}
    >
      <header className="dk-kepala">
        <Paralaks jenis="kepala" />
        <div className="dk-kepala-teks">
          <p className="dk-kecil">{d.sampul.tagline}</p>
          <h2 style={{ ['--huruf' as string]: d.penutup.pasangan.length }}>{d.sampul.nama1} <span>&amp;</span> {d.sampul.nama2}</h2>
          {d.tanggal ? <p>{d.tanggal}</p> : null}
          <p className="dk-untuk">Kepada Yth. <b>{d.sampul.tamu}</b></p>
        </div>
      </header>
      {d.bab.map(isi)}
      <Penutup d={d.penutup} />
    </Kerangka>
  );
}

export const entriDioramaKertas: EntriTemplate = {
  kode: 'diorama-kertas',
  nama: 'Diorama Kertas',
  Komponen: TemplateDioramaKertas,
};
daftarkanTemplate(entriDioramaKertas);
