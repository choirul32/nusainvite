import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Guild from './peta-petualangan/guild';
import Karakter from './peta-petualangan/karakter';
import Kerangka from './peta-petualangan/kerangka';
import Kisah from './peta-petualangan/kisah';
import Lokasi from './peta-petualangan/lokasi';
import Peti from './peta-petualangan/peti';
import Prolog from './peta-petualangan/prolog';
import Relik from './peta-petualangan/relik';
import Rsvp from './peta-petualangan/rsvp';
import Sprite from './peta-petualangan/sprite';
import Tamat from './peta-petualangan/tamat';
import { susunPeta, type InfoStage } from './peta-petualangan/data';
import './peta-petualangan/dasar.css';
import './peta-petualangan/gerbang.css';
import './peta-petualangan/dunia.css';
import './peta-petualangan/bab.css';
import './peta-petualangan/form.css';

/* Template 10: Peta Petualangan.

   Gulungan peta bersegel dibuka, jejak tergambar sampai kastil, lalu undangan berupa stage
   bergaya game: tiap stage yang dilewati mendapat cap CHECKPOINT dan XP, bidak di peta mini ikut
   berpindah. Stage yang datanya kosong dilewati dan nomornya menyesuaikan. Ilustrasi dan font dari
   /peta-petualangan/ (demo mandiri). Semua gaya di bawah akar `.pt-akar`. */

export default function TemplatePetaPetualangan(props: UndanganProps) {
  const d = susunPeta(props);
  const isi = (info: InfoStage) => {
    switch (info.kunci) {
      case 'prolog': return <Prolog key="prolog" info={info} d={d} />;
      case 'karakter': return <Karakter key="karakter" info={info} orang={d.mempelai} />;
      case 'kisah': return <Kisah key="kisah" info={info} bab={d.bab} />;
      case 'lokasi': return d.acara && <Lokasi key="lokasi" info={info} d={d.acara} />;
      case 'relik': return <Relik key="relik" info={info} foto={d.galeri} />;
      case 'rsvp': return d.rsvp && <Rsvp key="rsvp" info={info} d={d.rsvp} />;
      case 'peti': return d.kado && <Peti key="peti" info={info} d={d.kado} />;
      case 'guild': return d.ucapan && <Guild key="guild" info={info} d={d.ucapan} />;
      case 'tamat': return <Tamat key="tamat" info={info} d={d.penutup} />;
    }
  };
  return (
    <Kerangka
      tamu={d.sampul.tamu} pasangan={d.penutup.pasangan} versi={d.versi} inisial={d.sampul.inisial.replace('·', '&')}
      musik={props.tautan.musik} stage={d.stage} adaBonus={d.adaBonus}
      sudahRsvp={d.adaBonus && Boolean(d.rsvp?.sesi.some((s) => s.jawaban))}
    >
      <Sprite />
      {d.stage.map(isi)}
    </Kerangka>
  );
}

export const entriPetaPetualangan: EntriTemplate = {
  kode: 'peta-petualangan',
  nama: 'Peta Petualangan',
  Komponen: TemplatePetaPetualangan,
};
daftarkanTemplate(entriPetaPetualangan);
