import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { G } from './malam-perdana/aset';
import { Acara, KartuJudul, Kisah, Kredit, Mempelai } from './malam-perdana/bagian';
import * as P from './malam-perdana/pulau';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 32: "Malam Perdana" (2026-12-25, docs/product/seri-laris.md).

   Karcis disobek, lampu gedung padam, lalu kalian menjadi film yang tayang perdana malam ini. Ornamennya
   bersudut: berkas sorot patah, panah, dan undakan. Popcorn, klaket, dan kursi hanya hiburan; tanggal,
   tempat, dan rekening selalu langsung terbaca. */

export default function TemplateMalamPerdana(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const trailer = { awal: d.galeri[0]?.src ?? null, akhir: d.galeri[1]?.src ?? (a.fotoSampul ? foto('sampul') : null), satu: potong?.[0] ?? d.mempelai[0].foto, dua: potong?.[1] ?? d.mempelai[1].foto, potong: Boolean(potong) };
  return (
    <P.Akar
      pintuUtama kelas="tm-akar mp-akar" musik={props.tautan.musik} waktu={{ lagu: 4200, tuntas: 10900 }} waktuSingkat={{ lagu: 300, tuntas: 3000 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} foto={trailer} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} depan={<i className="mp-pita" aria-hidden="true" />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan"><KartuJudul d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai"><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung"><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat"><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><P.Klaket nama={d.penutup.pasangan} /><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Popcorn dulu"><P.Popcorn /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih"><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<P.TiraiAkhir />}>
          <Kredit d={d.penutup} nama={[d.mempelai[0].nama, d.mempelai[1].nama]} tamu={props.tamu?.nama ?? null} />
          <P.TombolUlang>Putar lagi dari awal</P.TombolUlang>
          <P.Penonton />
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriMalamPerdana: EntriTemplate = { kode: 'malam-perdana', nama: 'Malam Perdana', Komponen: TemplateMalamPerdana };
daftarkanTemplate(entriMalamPerdana);
