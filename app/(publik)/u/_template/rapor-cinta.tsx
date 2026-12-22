import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Absen from './rapor-cinta/absen';
import Acara, { Papan } from './rapor-cinta/acara';
import BukuStiker from './rapor-cinta/buku-stiker';
import Catatan from './rapor-cinta/catatan';
import Celengan from './rapor-cinta/celengan';
import Cerita from './rapor-cinta/cerita';
import Galeri from './rapor-cinta/galeri';
import Kerangka from './rapor-cinta/kerangka';
import Nilai from './rapor-cinta/nilai';
import Rsvp from './rapor-cinta/rsvp';
import Siswa from './rapor-cinta/siswa';
import Ulangan from './rapor-cinta/ulangan';
import { susunRapor } from './rapor-cinta/data';
import './rapor-cinta/dasar.css';
import './rapor-cinta/bagian.css';
import './rapor-cinta/form.css';

/* Template 11: Rapor Cinta.

   Sampul rapor dibuka, lalu undangan berupa buku tulis bergaris: foto dulu/sekarang yang digeser,
   ulangan harian dari data acara, buku kisah yang dibalik, papan tulis hitung mundur, dan papan
   stiker ucapan. Bagian yang datanya kosong tidak dirender. Ilustrasi dan font dari /rapor-cinta/
   (demo mandiri). Semua gaya di bawah akar `.rc-akar`. */

export default function TemplateRaporCinta(props: UndanganProps) {
  const d = susunRapor(props);
  const jawaban = props.tamu ? props.sesi.flatMap((s) => (s.jawaban ? [s.jawaban.status] : [])) : [];
  const hadirAwal = jawaban.length === 0 ? null : jawaban.includes('hadir') ? 'hadir' : 'tidak';
  return (
    <Kerangka pasangan={d.penutup.pasangan} tanggal={d.tanggal} tamu={d.sampul.tamu} musik={props.tautan.musik} hadirAwal={hadirAwal}>
      <Siswa siswa={d.siswa} />
      <Catatan d={d.kutipan} />
      {d.soal.length > 0 ? <Ulangan soal={d.soal} /> : null}
      {d.bab.length > 0 ? <Cerita bab={d.bab} /> : null}
      {d.acara ? <Papan d={d.acara} /> : null}
      {d.acara ? <Acara d={d.acara} /> : null}
      {d.galeri.length > 0 ? <Galeri foto={d.galeri} /> : null}
      {d.penutup.turut.length > 0 ? <Absen turut={d.penutup.turut} /> : null}
      {d.rsvp ? <Rsvp d={d.rsvp} /> : null}
      {d.ucapan ? <BukuStiker d={d.ucapan} daftar={d.stiker} /> : null}
      {d.kado ? <Celengan d={d.kado} /> : null}
      <Nilai d={d.penutup} />
    </Kerangka>
  );
}

export const entriRaporCinta: EntriTemplate = {
  kode: 'rapor-cinta',
  nama: 'Rapor Cinta',
  Komponen: TemplateRaporCinta,
};
daftarkanTemplate(entriRaporCinta);
