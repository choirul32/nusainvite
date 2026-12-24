import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import Akar, { TombolUlang } from './adat/akar';
import Rumpun from './adat/rumpun';
import { Bagian, Kutipan, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { TEPI, TEPI_KANAN } from './payung-geulis/aset';
import { Acara, Mempelai, Merpati } from './payung-geulis/bagian';
import Hitung from './payung-geulis/hitung';
import Kado from './payung-geulis/kado';
import JalanKisah from './payung-geulis/jalan-kisah';
import Panggung from './payung-geulis/panggung';
import Pintu from './payung-geulis/pintu';
import RodaGaleri from './payung-geulis/roda-galeri';
import Rsvp from './payung-geulis/rsvp';
import Sawer from './payung-geulis/sawer';
import Ucapan from './payung-geulis/ucapan';
import { susun } from './popup-jawa/susun';
import './adat/dasar.css';
import './payung-geulis/dasar.css';
import './payung-geulis/gerak.css';
import './payung-geulis/isi.css';

/* Template 18: Sunda "Payung Geulis" (2026-12-24, docs/product/seri-adat.md).

   Payung kertas terlipat diputar tamu sampai mekar, lalu menjadi latar kedua mempelai. Payung yang sama
   menahan sawer, menunjukkan waktu, menggelinding di jalan kisah, menjadi roda galeri, dan membawa nama
   tamu yang hadir. Bagian kosong tidak dirender. */

const WAKTU = { lagu: 2700, tuntas: 4200 };
const WAKTU_SINGKAT = { lagu: 300, tuntas: 1700 };

export default function TemplatePayungGeulis(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const tepi = <><Rumpun helai={TEPI} kelas="pg-tepi pg-tepi-1" /><Rumpun helai={TEPI_KANAN} kelas="pg-tepi pg-tepi-2" mulai={160} /></>;
  return (
    <Akar
      kelas="pg-akar" musik={props.tautan.musik} waktu={WAKTU} waktuSingkat={WAKTU_SINGKAT} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<Pintu d={d.sampul} />} panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan"><Sawer /><Kutipan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={tepi}><Mempelai orang={d.mempelai} /></Bagian>
        {depan ? <Bagian kunci="hitung"><Hitung target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={tepi}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><JalanKisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><RodaGaleri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={tepi}><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={tepi}><Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<Merpati />}><TeksPenutup d={d.penutup} terima="Hatur nuhun" /><TombolUlang>Lipat lagi payungnya</TombolUlang></Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Akar>
  );
}

export const entriPayungGeulis: EntriTemplate = { kode: 'payung-geulis', nama: 'Sunda Payung Geulis', Komponen: TemplatePayungGeulis };
daftarkanTemplate(entriPayungGeulis);
