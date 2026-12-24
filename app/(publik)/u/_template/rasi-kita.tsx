import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, Kutipan, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { G } from './rasi-kita/aset';
import { Acara, LangitFajar, Mempelai, Pemisah, SosokAkhir } from './rasi-kita/bagian';
import { Untai } from './rasi-kita/hiasan';
import * as P from './rasi-kita/pulau';
import Panggung from './taman/panggung';

/* Template 33: "Rasi Kita" (2026-12-25, docs/product/seri-laris.md).

   Tamu menyambung bintang sampai membentuk dua sosok, lalu langitnya pecah menjadi prisma. Semua gambarnya
   garis dan bidang bersudut. Rasi di sini rekaan; tidak ada klaim letak bintang pada hari pernikahan. */

export default function TemplateRasiKita(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar rk-akar" musik={props.tautan.musik} waktu={{ lagu: 3600, tuntas: 5700 }} waktuSingkat={{ lagu: 300, tuntas: 2700 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<Untai />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan"><div className="rk-petikan ad-m"><Kutipan d={d.kutipan} /><Pemisah /></div></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai"><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung"><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat"><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><P.Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Rangkai rasi Anda"><P.Rangkai nama={d.sampul.tamu} /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih"><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<LangitFajar />}>
          <SosokAkhir /><TeksPenutup d={d.penutup} /><P.TombolUlang>Sambung lagi bintangnya</P.TombolUlang><P.Rubah />
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriRasiKita: EntriTemplate = { kode: 'rasi-kita', nama: 'Rasi Kita', Komponen: TemplateRasiKita };
daftarkanTemplate(entriRasiKita);
