/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { G, PENUTUP } from './herbarium/aset';
import { Acara, DepanSampul, Mempelai, Petikan, Ruang } from './herbarium/bagian';
import Kartu from './herbarium/kartu';
import Kisah from './herbarium/kisah';
import * as P from './herbarium/pulau';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 41: "Herbarium" (2026-12-25, docs/product/seri-bunga.md).

   Tamu memutar mur alat pengepres sampai longgar. Papan, karton, dan kertasnya tersibak, bunga pres beterbangan menjadi
   nama kalian. Di tiap bagian selembar spesimen diangkat ke jendela: kelopaknya menyala dan uratnya terlihat. */

export default function TemplateHerbarium(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const dua = `${d.judul.nama1} ${d.judul.nama2}`.length > 17;
  return (
    <P.Akar
      pintuUtama kelas={`tm-akar hb-akar${dua ? ' hb-dua' : ''}`} musik={props.tautan.musik} waktu={{ lagu: 3300, tuntas: 5300 }} waktuSingkat={{ lagu: 300, tuntas: 3300 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<P.CahayaSampul />} depan={<DepanSampul />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Ruang kunci="kutipan" lembar="pakis"><Petikan d={d.kutipan} /></Ruang> : null}
        <Ruang kunci="mempelai" lembar="kosmos" judul="Kedua mempelai" kuntum="kosmos"><Mempelai d={d.mempelai} /></Ruang>
        {terdekat ? <Ruang kunci="hitung" lembar="biru" judul={`Menuju ${terdekat.nama}`} kuntum="delfin"><P.Hitung target={terdekat.mulai} /></Ruang> : null}
        {d.acara ? <Ruang kunci="acara" lembar="ungu" judul="Waktu dan tempat" kuntum="pansy"><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" lembar="rangka" judul="Kisah kami" kuntum="bugenvil"><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" lembar="kuning" judul="Galeri" kuntum="popi"><P.Galeri foto={d.galeri} /></Ruang> : null}
        <Ruang kunci="main" judul="Pres buket Anda" kuntum="nigella"><P.Buket nama={props.tamu?.nama || 'tamu kami'} /></Ruang>
        {d.rsvp ? <Ruang kunci="rsvp" lembar="langit" judul="Konfirmasi hadir" kuntum="delfin"><P.Rsvp d={d.rsvp} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" lembar="soka" judul="Doa dan ucapan" kuntum="popi"><P.Ucapan d={d.ucapan} /></Ruang> : null}
        {d.kado ? <Ruang kunci="kado" lembar="kacang" judul="Tanda kasih" kuntum="pansy"><P.Kado d={d.kado} /></Ruang> : null}
        <Ruang kunci="penutup" hias={<img className="hb-jendela-senja" src={PENUTUP.src} alt="" width={PENUTUP.w} height={PENUTUP.h} loading="lazy" draggable={false} />}>
          <Kartu pasang="pita" tangkai={['lavender', 'kosmos']}><TeksPenutup d={d.penutup} /><P.TombolUlang>Buka lagi pengepresnya</P.TombolUlang></Kartu>
        </Ruang>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriHerbarium: EntriTemplate = { kode: 'herbarium', nama: 'Herbarium', Komponen: TemplateHerbarium };
daftarkanTemplate(entriHerbarium);
