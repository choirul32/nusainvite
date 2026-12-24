/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';
import { G, SENJA } from './ukir-jati/aset';
import { Acara, Mempelai, Petikan, Ruang } from './ukir-jati/bagian';
import Kisah from './ukir-jati/kisah';
import * as P from './ukir-jati/pulau';

/* Template 38: "Ukir Jati" (2026-12-25, docs/product/seri-abstrak.md).

   Papan jati polos dipahat jari tamu sampai menjadi sepasang pintu ukir. Semua ukirannya dihitung dari peta
   tinggi, jadi cahayanya bergeser saat digulir dan tiap bagian punya susunan daunnya sendiri. */

export default function TemplateUkirJati(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar uj-akar" musik={props.tautan.musik} waktu={{ lagu: 3700, tuntas: 5000 }} waktuSingkat={{ lagu: 300, tuntas: 3100 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} depan={<P.Relief kelas="uj-ambang" b={{ jenis: 'ambang', atas: 130 }} />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Ruang kunci="kutipan" dinding="kapur" lis={{ pita: 'tumpal', kode: 'emas' }} sulur={[3, 6]}><Petikan d={d.kutipan} /></Ruang> : null}
        <Ruang kunci="mempelai" dinding="hijau" judul="Kedua mempelai" lis={{ pita: 'sulur', benih: 5, rupa: { tanah: 'hijau' } }} sulur={[8, 11]}><Mempelai d={d.mempelai} /></Ruang>
        {terdekat ? <Ruang kunci="hitung" dinding="muda" judul={`Menuju ${terdekat.nama}`} lis={{ pita: 'awan', benih: 7, rupa: { kayu: 'muda' } }}><P.Hitung target={terdekat.mulai} /></Ruang> : null}
        {d.acara ? <Ruang kunci="acara" dinding="kapur" judul="Waktu dan tempat" lis={{ pita: 'patran', kode: 'emas', benih: 9 }} sulur={[14, 5]}><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" dinding="jati" judul="Kisah kami" lis={{ pita: 'sulur', kode: 'emas', benih: 11 }}><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" dinding="merah" judul="Galeri" lis={{ pita: 'tumpal', benih: 13 }} sulur={[17, 20]}><P.Galeri foto={d.galeri} /></Ruang> : null}
        <Ruang kunci="main" dinding="muda" judul="Ukir satu panel" lis={{ pita: 'patran', benih: 15, rupa: { kayu: 'muda' } }}><P.Sepuh nama={props.tamu?.nama || 'tamu kami'} /></Ruang>
        {d.rsvp ? <Ruang kunci="rsvp" dinding="hijau" judul="Konfirmasi hadir" lis={{ pita: 'awan', kode: 'emas', benih: 17, rupa: { tanah: 'hijau' } }} sulur={[23, 9]}><P.Rsvp d={d.rsvp} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" dinding="kapur" judul="Doa dan ucapan" lis={{ pita: 'sulur', benih: 19 }} sulur={[26, 12]}><P.Ucapan d={d.ucapan} /></Ruang> : null}
        {d.kado ? <Ruang kunci="kado" dinding="merah" judul="Tanda kasih" lis={{ pita: 'patran', kode: 'emas', benih: 21 }} sulur={[29, 15]}><P.Kado d={d.kado} /></Ruang> : null}
        <Ruang kunci="penutup" dinding="senja" lis={{ pita: 'tumpal', kode: 'emas', benih: 23 }} hias={<img className="uj-senja" src={SENJA.src} alt="" width={SENJA.w} height={SENJA.h} loading="lazy" draggable={false} />}>
          <P.Papan o={{ pita: 'sulur', kode: 'emas', rumpun: [0, 2], benih: 71, l: 28, burung: true, rupa: { tanah: 'merah' } }}><TeksPenutup d={d.penutup} /><P.TombolUlang>Pahat lagi pintunya</P.TombolUlang></P.Papan>
        </Ruang>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriUkirJati: EntriTemplate = { kode: 'ukir-jati', nama: 'Ukir Jati', Komponen: TemplateUkirJati };
daftarkanTemplate(entriUkirJati);
