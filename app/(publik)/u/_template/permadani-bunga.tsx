/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { G, PENUTUP } from './permadani-bunga/aset';
import { Acara, DepanSampul, Mempelai, Panel, Petikan, Ruang } from './permadani-bunga/bagian';
import Kisah from './permadani-bunga/kisah';
import * as P from './permadani-bunga/pulau';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 43: "Permadani Bunga" (2026-12-25, docs/product/seri-bunga.md).

   Tamu menarik teropong menyilang benang lungsin. Permadani seribu bunga menenun dirinya baris demi baris dari
   bawah sampai hewan-hewannya muncul dan kalian berdiri di tengahnya. Tiap bagian menenun kainnya saat digulir. */

export default function TemplatePermadaniBunga(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const dua = `${d.judul.nama1} ${d.judul.nama2}`.length > 17;
  return (
    <P.Akar
      pintuUtama kelas={`tm-akar pb-akar${dua ? ' pb-dua' : ''}`} musik={props.tautan.musik} waktu={{ lagu: 3400, tuntas: 5000 }} waktuSingkat={{ lagu: 300, tuntas: 2700 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<div className="pb-lipit pb-latar" aria-hidden="true"><i /></div>} depan={<DepanSampul />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Ruang kunci="kutipan" kain="malam" lis="merah"><Petikan d={d.kutipan} /></Ruang> : null}
        <Ruang kunci="mempelai" kain="teal" lis="malam" judul="Kedua mempelai"><Mempelai d={d.mempelai} /></Ruang>
        {terdekat ? <Ruang kunci="hitung" kain="merah" lis="lumut" judul={`Menuju ${terdekat.nama}`}><P.Hitung target={terdekat.mulai} /></Ruang> : null}
        {d.acara ? <Ruang kunci="acara" kain="lumut" lis="merah" judul="Waktu dan tempat"><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" kain="krem" lis="lumut" judul="Kisah kami"><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" kain="anggur" lis="mustar" judul="Galeri"><P.Galeri foto={d.galeri} /></Ruang> : null}
        <Ruang kunci="main" lis="malam" judul="Tenun pola Anda"><P.TenunSendiri nama={props.tamu?.nama || 'tamu kami'} /></Ruang>
        {d.rsvp ? <Ruang kunci="rsvp" kain="malam" lis="mustar" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" kain="mustar" lis="malam" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Ruang> : null}
        {d.kado ? <Ruang kunci="kado" kain="teal" lis="mustar" judul="Tanda kasih"><P.Kado d={d.kado} /></Ruang> : null}
        <Ruang kunci="penutup" lis="malam" hias={<img className="pb-senja" src={PENUTUP.src} alt="" width={PENUTUP.w} height={PENUTUP.h} loading="lazy" draggable={false} />}>
          <Panel bingkai="malam" semak={[4, 0, 9, 15, 1, 13]} hewan="kelinci"><TeksPenutup d={d.penutup} /><P.TombolUlang>Tenun lagi dari awal</P.TombolUlang></Panel>
        </Ruang>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriPermadaniBunga: EntriTemplate = { kode: 'permadani-bunga', nama: 'Permadani Bunga', Komponen: TemplatePermadaniBunga };
daftarkanTemplate(entriPermadaniBunga);
