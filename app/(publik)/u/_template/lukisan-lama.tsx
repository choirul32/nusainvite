/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { G, PENUTUP } from './lukisan-lama/aset';
import { Acara, BelakangSampul, DepanSampul, Kisah, Label, Mempelai, Petikan, Ruang } from './lukisan-lama/bagian';
import * as P from './lukisan-lama/pulau';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 42: "Lukisan Lama" (2026-12-25, docs/product/seri-bunga.md).

   Tamu membersihkan pernis kusam dengan kapas sampai warnanya menyala, lalu bunga di tengah lukisan menyibak dan mempelai
   muncul. Di tiap bagian bunga lukisannya tumbuh keluar melewati bingkai. */

export default function TemplateLukisanLama(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const dua = `${d.judul.nama1} ${d.judul.nama2}`.length > 17;
  return (
    <P.Akar
      pintuUtama kelas={`tm-akar ll-akar${dua ? ' ll-dua' : ''}`} musik={props.tautan.musik} waktu={{ lagu: 3300, tuntas: 5000 }} waktuSingkat={{ lagu: 300, tuntas: 3300 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<BelakangSampul />} depan={<DepanSampul />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Ruang kunci="kutipan" warna="hijau"><P.Lukisan kode="hijau" kupu="putih" mekar="tulip" /><Petikan d={d.kutipan} /></Ruang> : null}
        <Ruang kunci="mempelai" warna="anggur" judul="Kedua mempelai" juntai="anggur"><Mempelai d={d.mempelai} /></Ruang>
        {terdekat ? <Ruang kunci="hitung" warna="biru" judul={`Menuju ${terdekat.nama}`}><P.Hitung target={terdekat.mulai} /></Ruang> : null}
        {d.acara ? <Ruang kunci="acara" warna="umber" judul="Waktu dan tempat"><P.Lukisan kode="umber" kupu="jingga" mekar="peoni" /><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" warna="lumut" judul="Kisah kami" juntai="lumut"><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" warna="terung" judul="Galeri" juntai="terung"><P.Galeri foto={d.galeri} /></Ruang> : null}
        <Ruang kunci="main" judul="Pulihkan lukisan ini"><P.Pulihkan nama={props.tamu?.nama || 'tamu kami'} /></Ruang>
        {d.rsvp ? <Ruang kunci="rsvp" warna="teal" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" warna="kayu" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Ruang> : null}
        {d.kado ? <Ruang kunci="kado" warna="oker" judul="Tanda kasih" juntai="oker"><P.Kado d={d.kado} /></Ruang> : null}
        <Ruang kunci="penutup" hias={<img className="ll-sore" src={PENUTUP.src} alt="" width={PENUTUP.w} height={PENUTUP.h} loading="lazy" draggable={false} />}>
          <Label><TeksPenutup d={d.penutup} /><P.TombolUlang>Bersihkan lagi lukisannya</P.TombolUlang></Label>
        </Ruang>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriLukisanLama: EntriTemplate = { kode: 'lukisan-lama', nama: 'Lukisan Lama', Komponen: TemplateLukisanLama };
daftarkanTemplate(entriLukisanLama);
