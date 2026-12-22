import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Kerangka from './pagelaran-wayang/kerangka';
import Panggung, { DefinisiSvg } from './pagelaran-wayang/panggung';
import Mempelai from './pagelaran-wayang/mempelai';
import Jadwal from './pagelaran-wayang/jadwal';
import Album from './pagelaran-wayang/album';
import Rsvp from './pagelaran-wayang/rsvp';
import Pangestu from './pagelaran-wayang/pangestu';
import Kado from './pagelaran-wayang/kado';
import Pungkas from './pagelaran-wayang/pungkas';
import { susunWayang } from './pagelaran-wayang/data';
import './pagelaran-wayang/dasar.css';
import './pagelaran-wayang/panggung.css';
import './pagelaran-wayang/bab.css';
import './pagelaran-wayang/form.css';

/* Template 9: Pagelaran Wayang.

   Gerbang "Nyalakan blencong", lalu panggung wayang kulit yang digerakkan gulir: gunungan menyibak,
   nama mempelai, dua wayang bertemu dengan empat keterangan babak (dari Kisah dasbor), hujan dan
   payung, melati, lalu senja dan pendopo berlentera dengan ringkasan acara (hari + pasaran).
   Sesudahnya bab biasa: mempelai (potret disogan), hitung mundur + sesi, album, RSVP, pangestu,
   tanda kasih, penutup. Ilustrasi dan font dari /pagelaran-wayang/ (demo mandiri). Musik dari
   dasbor, atau gamelan slendro sintesis bila kosong. Semua gaya di bawah akar `.pw-akar`. */

export default function TemplatePagelaranWayang(props: UndanganProps) {
  const d = susunWayang(props);
  return (
    <Kerangka tamu={d.sampul.tamu} musik={props.tautan.musik} ariaUtama={`Undangan ${d.judul.nama1} & ${d.judul.nama2}`}>
      <DefinisiSvg />
      <Panggung judul={d.judul} babak={d.babak} acara={d.panggung} />
      <div className="pw-sawise">
        <Mempelai orang={d.mempelai} kutipan={d.kutipan} tamu={d.sampul.tamu} />
        {d.acara ? <Jadwal d={d.acara} /> : null}
        {d.galeri.length > 0 ? <Album foto={d.galeri} /> : null}
        {d.rsvp ? <Rsvp d={d.rsvp} /> : null}
        {d.ucapan ? <Pangestu d={d.ucapan} /> : null}
        {d.kado ? <Kado d={d.kado} /> : null}
        <Pungkas d={d.penutup} />
      </div>
    </Kerangka>
  );
}

export const entriPagelaranWayang: EntriTemplate = {
  kode: 'pagelaran-wayang',
  nama: 'Pagelaran Wayang',
  Komponen: TemplatePagelaranWayang,
};
daftarkanTemplate(entriPagelaranWayang);
