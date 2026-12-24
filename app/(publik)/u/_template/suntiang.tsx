import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import Akar, { TombolUlang } from './adat/akar';
import { Bagian, Kutipan, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, Halaman, Mempelai, Sudut, Untaian } from './suntiang/bagian';
import Hitung from './suntiang/hitung';
import JalanBendi from './suntiang/jalan-bendi';
import Kado from './suntiang/kado';
import Panggung from './suntiang/panggung';
import Pintu from './suntiang/pintu';
import RamGaleri from './suntiang/ram-galeri';
import Rsvp from './suntiang/rsvp';
import Ucapan from './suntiang/ucapan';
import './adat/dasar.css';
import './suntiang/dasar.css';
import './suntiang/gerak.css';
import './suntiang/isi.css';

/* Template 20: Minang "Suntiang" (2026-12-24, docs/product/seri-adat.md).

   Tamu mengusap melengkung untuk menanam bunga emas suntiang di atas beludru hitam. Seluruh dunianya sulaman
   sutra bergradasi: bukit, rumah gadang, dan bendi yang berjalan saat kisah digulir. Tamu yang hadir menjadi
   bunga terakhir di puncak. Bagian kosong tidak dirender. */

const WAKTU = { lagu: 2700, tuntas: 4300 };
const WAKTU_SINGKAT = { lagu: 300, tuntas: 1700 };

export default function TemplateSuntiang(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <Akar
      kelas="mn-akar" musik={props.tautan.musik} waktu={WAKTU} waktuSingkat={WAKTU_SINGKAT} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<Pintu d={d.sampul} />} panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={<Sudut sisi="dua" />}><Kutipan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Anak daro & marapulai"><Mempelai orang={d.mempelai} /></Bagian>
        {depan ? <Bagian kunci="hitung"><Hitung target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<Untaian />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <section className="ad-bagian ad-b-kisah" aria-label="Kisah kami"><JalanBendi kisah={d.kisah} /></section> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><RamGaleri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={<Sudut sisi="kiri" />}><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<Sudut sisi="kanan" />}><Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<Untaian />}><TeksPenutup d={d.penutup} terima="Tarimo kasih" /><TombolUlang>Susun lagi suntiangnya</TombolUlang><Halaman /></Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Akar>
  );
}

export const entriSuntiang: EntriTemplate = { kode: 'suntiang', nama: 'Minang Suntiang', Komponen: TemplateSuntiang };
daftarkanTemplate(entriSuntiang);
