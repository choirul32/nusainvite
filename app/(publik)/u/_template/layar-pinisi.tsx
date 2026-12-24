import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import Akar, { TombolUlang } from './adat/akar';
import { Bagian, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { Acara, Berlayar, Dahan, Kisah, Kutipan, Mempelai } from './layar-pinisi/bagian';
import BenderaGaleri from './layar-pinisi/bendera-galeri';
import Hitung from './layar-pinisi/hitung';
import Kado from './layar-pinisi/kado';
import Panggung from './layar-pinisi/panggung';
import Pintu from './layar-pinisi/pintu';
import Rsvp from './layar-pinisi/rsvp';
import Ucapan from './layar-pinisi/ucapan';
import { susun } from './popup-jawa/susun';
import './adat/dasar.css';
import './layar-pinisi/dasar.css';
import './layar-pinisi/gerak.css';
import './layar-pinisi/isi.css';

/* Template 22: Bugis "Layar Pinisi" (2026-12-24, docs/product/seri-adat.md).

   Tamu menarik tali sampai ketujuh layar sutra pinisi naik, lalu kapal melaju di laut bunga bugenvil saat
   senja. Isinya ditulis di layar, di balik gerbang walasuji, dan di bendera yang berkibar. Bagian kosong
   tidak dirender. */

const WAKTU = { lagu: 2900, tuntas: 4400 };
const WAKTU_SINGKAT = { lagu: 300, tuntas: 1700 };

export default function TemplateLayarPinisi(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <Akar
      kelas="pn-akar" musik={props.tautan.musik} waktu={WAKTU} waktuSingkat={WAKTU_SINGKAT} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<Pintu d={d.sampul} />} panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan"><Kutipan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={<Dahan kanan />}><Mempelai orang={d.mempelai} /></Bagian>
        {depan ? <Bagian kunci="hitung"><Hitung target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<Dahan />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><BenderaGaleri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={<Dahan kanan />}><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<Dahan />}><Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup"><TeksPenutup d={d.penutup} terima="Kurru sumange’" /><TombolUlang>Turunkan lagi layarnya</TombolUlang><Berlayar /></Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Akar>
  );
}

export const entriLayarPinisi: EntriTemplate = { kode: 'layar-pinisi', nama: 'Bugis Layar Pinisi', Komponen: TemplateLayarPinisi };
daftarkanTemplate(entriLayarPinisi);
