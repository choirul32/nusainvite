/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { G, SENJA } from './batik-buketan/aset';
import { Acara, DepanSampul, Mempelai, Mori, Petikan, Ruang } from './batik-buketan/bagian';
import Kisah from './batik-buketan/kisah';
import * as P from './batik-buketan/pulau';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 40: "Batik Buketan" (2026-12-25, docs/product/seri-bunga.md).

   Kain putih bergaris malam dicelup tamu tiga kali: merah muda, kuning, toska. Malamnya dilorod, garisnya menyala
   putih, dan kalian muncul di depan buketnya. Di tiap bagian, warna kain meresap turun mengikuti guliran. */

export default function TemplateBatikBuketan(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const dua = `${d.judul.nama1} ${d.judul.nama2}`.length > 17;
  return (
    <P.Akar
      pintuUtama kelas={`tm-akar bb-akar${dua ? ' bb-dua' : ''}`} musik={props.tautan.musik} waktu={{ lagu: 3300, tuntas: 4900 }} waktuSingkat={{ lagu: 300, tuntas: 2600 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<div className="bb-latar" aria-hidden="true" />} depan={<DepanSampul />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Ruang kunci="kutipan" kain="kuning"><Petikan d={d.kutipan} /></Ruang> : null}
        <Ruang kunci="mempelai" kain="pink" sore="biru" judul="Kedua mempelai"><Mempelai d={d.mempelai} /></Ruang>
        {terdekat ? <Ruang kunci="hitung" kain="mengkudu" judul={`Menuju ${terdekat.nama}`}><P.Hitung target={terdekat.mulai} /></Ruang> : null}
        {d.acara ? <Ruang kunci="acara" kain="hijau" judul="Waktu dan tempat"><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" kain="jingga" judul="Kisah kami"><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" kain="biru" judul="Galeri"><P.Galeri foto={d.galeri} /></Ruang> : null}
        <Ruang kunci="main" judul="Colet kain Anda"><P.Colet nama={props.tamu?.nama || 'tamu kami'} /></Ruang>
        {d.rsvp ? <Ruang kunci="rsvp" kain="kuning" sore="pink" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" kain="toska" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Ruang> : null}
        {d.kado ? <Ruang kunci="kado" kain="jingga" sore="mengkudu" judul="Tanda kasih"><P.Kado d={d.kado} /></Ruang> : null}
        <Ruang kunci="penutup" hias={<img className="bb-senja" src={SENJA.src} alt="" width={SENJA.w} height={SENJA.h} loading="lazy" draggable={false} />}>
          <Mori pita="merah" tangkai={[1, 4]}><TeksPenutup d={d.penutup} /><P.TombolUlang>Celup lagi kainnya</P.TombolUlang></Mori>
        </Ruang>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriBatikBuketan: EntriTemplate = { kode: 'batik-buketan', nama: 'Batik Buketan', Komponen: TemplateBatikBuketan };
daftarkanTemplate(entriBatikBuketan);
