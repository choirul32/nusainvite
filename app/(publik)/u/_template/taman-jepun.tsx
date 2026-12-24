import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import Akar, { TombolUlang } from './adat/akar';
import { Bagian, Kutipan, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, GerbangBertemu, Kisah, Mempelai, Semak } from './taman-jepun/bagian';
import Burung from './taman-jepun/burung';
import Hitung from './taman-jepun/hitung';
import Kado from './taman-jepun/kado';
import KreiGaleri from './taman-jepun/krei-galeri';
import Panggung from './taman-jepun/panggung';
import Pintu from './taman-jepun/pintu';
import Rsvp from './taman-jepun/rsvp';
import Ucapan from './taman-jepun/ucapan';
import './adat/dasar.css';
import './taman-jepun/dasar.css';
import './taman-jepun/gerak.css';
import './taman-jepun/isi.css';

/* Template 19: Bali "Taman Jepun" (2026-12-24, docs/product/seri-adat.md).

   Kuncup jepun ditahan sampai mekar, menara terbelah menjadi candi bentar, dan tamu masuk ke taman bergaya
   lukisan Pengosekan. Di penutup kedua belahan bertemu kembali. Bagian kosong tidak dirender. */

const WAKTU = { lagu: 3000, tuntas: 4900 };
const WAKTU_SINGKAT = { lagu: 300, tuntas: 1900 };

export default function TemplateTamanJepun(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <Akar
      kelas="tj-akar" musik={props.tautan.musik} waktu={WAKTU} waktuSingkat={WAKTU_SINGKAT} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<Pintu d={d.sampul} />} panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={<Semak sisi="kiri" />}><Burung kelas="tj-jalak-besar" /><Kutipan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={<Semak />}><Mempelai orang={d.mempelai} /></Bagian>
        {depan ? <Bagian kunci="hitung"><Hitung target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<Semak sisi="kanan" />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={<Semak sisi="kiri" />}><KreiGaleri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={<Semak sisi="kanan" />}><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<Semak />}><Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup"><TeksPenutup d={d.penutup} terima="Matur suksma" /><TombolUlang>Tutup lagi gerbangnya</TombolUlang><GerbangBertemu /></Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Akar>
  );
}

export const entriTamanJepun: EntriTemplate = { kode: 'taman-jepun', nama: 'Bali Taman Jepun', Komponen: TemplateTamanJepun };
daftarkanTemplate(entriTamanJepun);
