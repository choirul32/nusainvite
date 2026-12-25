/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { G, RUANG } from './dinding-bunga/aset';
import { Acara, Contoh, Mempelai, Petikan, Ruang } from './dinding-bunga/bagian';
import Kisah from './dinding-bunga/kisah';
import * as P from './dinding-bunga/pulau';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 39: "Dinding Bunga" (2026-12-25, docs/product/seri-bunga.md).

   Dinding berlapis kertas cetak balok kayu. Tamu mengelupas lapis pertama, dua lapis berikutnya menyusul, dan kalian
   terlihat di balik sobekannya. Tiap bagian memakai motif lain, dan bunganya terangkat dari cetakan saat digulir. */

export default function TemplateDindingBunga(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const dua = `${d.judul.nama1} ${d.judul.nama2}`.length > 17;
  return (
    <P.Akar
      pintuUtama kelas={`tm-akar db-akar${dua ? ' db-dua' : ''}`} musik={props.tautan.musik} waktu={{ lagu: 3300, tuntas: 4600 }} waktuSingkat={{ lagu: 300, tuntas: 2700 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<P.SisaSampul />} depan={<div className="db-papan" aria-hidden="true"><i /></div>} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Ruang kunci="kutipan" motif="klematis" padat={1.3}><Petikan d={d.kutipan} /></Ruang> : null}
        <Ruang kunci="mempelai" motif="sepatu" judul="Kedua mempelai"><Mempelai d={d.mempelai} /></Ruang>
        {terdekat ? <Ruang kunci="hitung" motif="kenanga" judul={`Menuju ${terdekat.nama}`} lis={3}><P.Hitung target={terdekat.mulai} /></Ruang> : null}
        {d.acara ? <Ruang kunci="acara" motif="bakung" judul="Waktu dan tempat"><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" motif="soka" judul="Kisah kami" lis={2}><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" motif="peoni" judul="Galeri"><P.Galeri foto={d.galeri} /></Ruang> : null}
        <Ruang kunci="main" judul="Cetak kertas Anda" lis={1}><P.Cetak nama={props.tamu?.nama || 'tamu kami'} /></Ruang>
        {d.rsvp ? <Ruang kunci="rsvp" motif="iris" judul="Konfirmasi hadir" padat={1.5}><P.Rsvp d={d.rsvp} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" motif="cempaka" judul="Doa dan ucapan" lis={2}><P.Ucapan d={d.ucapan} /></Ruang> : null}
        {d.kado ? <Ruang kunci="kado" motif="bugenvil" judul="Tanda kasih"><P.Kado d={d.kado} /></Ruang> : null}
        <Ruang kunci="penutup" hias={<img className="db-senja" src={RUANG.src} alt="" width={RUANG.w} height={RUANG.h} loading="lazy" draggable={false} />}>
          <Contoh warna="merah" tangkai={['sepatu', 'cempaka']}><TeksPenutup d={d.penutup} /><P.TombolUlang>Kelupas lagi dindingnya</P.TombolUlang></Contoh>
        </Ruang>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriDindingBunga: EntriTemplate = { kode: 'dinding-bunga', nama: 'Dinding Bunga', Komponen: TemplateDindingBunga };
daftarkanTemplate(entriDindingBunga);
