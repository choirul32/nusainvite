import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { G } from './menara-emas/aset';
import { Acara, Mempelai, PelatNama, Petikan, Tingkat } from './menara-emas/bagian';
import * as P from './menara-emas/pulau';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 37: "Menara Emas" (2026-12-25, docs/product/seri-abstrak.md).

   Lift hotel menara. Tamu menarik tuas, naik sampai ke atap tempat kedua mempelai berdiri, lalu turun lantai
   demi lantai lewat guliran sampai ke lobi saat fajar. Tiap lantai punya pintu lift dan dinding sendiri. */

export default function TemplateMenaraEmas(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  /* Lantai dihitung dari bagian yang memang ada, turun sampai lobi. */
  const ada = [d.kutipan && 'kutipan', 'mempelai', terdekat && 'hitung', d.acara && 'acara', d.kisah.length && 'kisah', d.galeri.length && 'galeri', 'main', d.rsvp && 'rsvp', d.ucapan && 'ucapan', d.kado && 'kado', 'penutup'].filter(Boolean);
  const lantai = (k: string) => ada.length - ada.indexOf(k);
  return (
    <P.Akar
      pintuUtama kelas="tm-akar me-akar" musik={props.tautan.musik} waktu={{ lagu: 3700, tuntas: 6500 }} waktuSingkat={{ lagu: 300, tuntas: 3700 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} atap={ada.length + 1} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} depan={<PelatNama />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Tingkat kunci="kutipan" lantai={lantai('kutipan')} dinding="onyx"><Petikan d={d.kutipan} /></Tingkat> : null}
        <Tingkat kunci="mempelai" lantai={lantai('mempelai')} dinding="zamrud" judul="Kedua mempelai" mahkota={2}><Mempelai d={d.mempelai} /></Tingkat>
        {terdekat ? <Tingkat kunci="hitung" lantai={lantai('hitung')} dinding="kenari" judul={`Menuju ${terdekat.nama}`} mahkota={3}><P.Hitung target={terdekat.mulai} /></Tingkat> : null}
        {d.acara ? <Tingkat kunci="acara" lantai={lantai('acara')} dinding="gading" judul="Waktu dan tempat" mahkota={1}><Acara d={d.acara} /></Tingkat> : null}
        {d.kisah.length > 0 ? <Tingkat kunci="kisah" lantai={lantai('kisah')} dinding="onyx" judul="Kisah kami" mahkota={2}><P.Kisah kisah={d.kisah} /></Tingkat> : null}
        {d.galeri.length > 0 ? <Tingkat kunci="galeri" lantai={lantai('galeri')} dinding="mutiara" judul="Galeri" mahkota={3}><P.Galeri foto={d.galeri} /></Tingkat> : null}
        <Tingkat kunci="main" lantai={lantai('main')} dinding="kenari" judul="Nyalakan kotanya" mahkota={1}><P.Jendela inisial={[d.sampul.nama1, d.sampul.nama2]} /></Tingkat>
        {d.rsvp ? <Tingkat kunci="rsvp" lantai={lantai('rsvp')} dinding="zamrud" judul="Konfirmasi hadir" mahkota={2}><P.Rsvp d={d.rsvp} /></Tingkat> : null}
        {d.ucapan ? <Tingkat kunci="ucapan" lantai={lantai('ucapan')} dinding="gading" judul="Doa dan ucapan" mahkota={3}><P.Ucapan d={d.ucapan} /></Tingkat> : null}
        {d.kado ? <Tingkat kunci="kado" lantai={lantai('kado')} dinding="onyx" judul="Tanda kasih" mahkota={2}><P.Kado d={d.kado} /></Tingkat> : null}
        <Tingkat kunci="penutup" lantai={0} dinding="fajar" hias={<P.Gerbang />}>
          <div className="me-kaca"><TeksPenutup d={d.penutup} /><P.TombolUlang>Naik lagi ke atap</P.TombolUlang></div>
        </Tingkat>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk /><P.Penunjuk />
    </P.Akar>
  );
}

export const entriMenaraEmas: EntriTemplate = { kode: 'menara-emas', nama: 'Menara Emas', Komponen: TemplateMenaraEmas };
daftarkanTemplate(entriMenaraEmas);
