import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';
import { G } from './tinta-pualam/aset';
import { Acara, Bengkel, HalamanJudul, Mempelai, Sobekan, Susunan } from './tinta-pualam/bagian';
import * as P from './tinta-pualam/pulau';

/* Template 34: "Tinta Pualam" (2026-12-25, docs/product/seri-abstrak.md).

   Tamu menarik tinta yang mengapung di air; sisir merapikannya menjadi kertas marmer dan nama kalian muncul
   dari alirannya. Tiap bagian memakai pola marmer yang berbeda; tulisannya selalu di kertas polos. */

export default function TemplateTintaPualam(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar tp-akar" musik={props.tautan.musik} waktu={{ lagu: 3300, tuntas: 5400 }} waktuSingkat={{ lagu: 300, tuntas: 2700 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<Susunan />} depan={<><Sobekan /><P.Lipatan apa="bangau" kelas="tp-di-kiri" /><P.Lipatan apa="burung" kelas="tp-di-kanan" /></>} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={<P.Kertas pola="halus" palet="nila" benih={2} besar={1.25} />}><HalamanJudul d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" kelas="tp-polos" hias={<P.Lipatan apa="kupu" />}><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung" kelas="tp-kulit"><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<P.Kertas pola="ombak" palet="toska" benih={5} besar={1.15} />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami" kelas="tp-polos" hias={<P.Lipatan apa="perahu" />}><P.Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={<P.Kertas pola="pualam" palet="nila" benih={9} besar={1.2} />}><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Buat lembar Anda" kelas="tp-kulit"><P.Buat nama={d.sampul.tamu} /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={<P.Kertas pola="zigzag" palet="bata" benih={4} besar={1.3} />}><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan" kelas="tp-polos" hias={<P.Lipatan apa="hati" />}><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<P.Kertas pola="bulu" palet="lumut" benih={6} besar={1.35} />}><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" kelas="tp-polos" hias={<Bengkel />}>
          <TeksPenutup d={d.penutup} /><P.TombolUlang>Sisir lagi tintanya</P.TombolUlang>
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriTintaPualam: EntriTemplate = { kode: 'tinta-pualam', nama: 'Tinta Pualam', Komponen: TemplateTintaPualam };
daftarkanTemplate(entriTintaPualam);
