/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { G, HAMPAR, JATUH, SENJA } from './kebun-senja/aset';
import { Acara, Kisah, Mempelai, Sampler } from './kebun-senja/bagian';
import { Bendera, Lampu } from './kebun-senja/hiasan';
import * as P from './kebun-senja/pulau';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 31: "Kebun Senja" (2026-12-24, docs/product/seri-laris.md).

   Pintu lumbung digeser, cahaya sore masuk, dan meja jamuan menunggu. Ornamennya perca, tusuk silang, dan
   kapur yang bersudut. Limun, roti, dan menata meja hanya hiburan; info pentingnya selalu langsung terbaca. */

const hampar = (geser: number) => <P.Hampar src={HAMPAR} geser={geser} />;

export default function TemplateKebunSenja(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar kb-akar" musik={props.tautan.musik} waktu={{ lagu: 3200, tuntas: 4900 }} waktuSingkat={{ lagu: 300, tuntas: 3000 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<><Lampu /><Bendera jumlah={8} lendut={34} /></>} depan={<i className="kb-meja" aria-hidden="true" />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={hampar(0.55)}><Sampler d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={<Bendera jumlah={9} lendut={30} />}><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung"><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={hampar(0.7)}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={hampar(0.35)}><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Dapur kebun"><P.Dapur /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan" hias={hampar(0.85)}><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<Lampu jumlah={2} />}><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<><img className="kb-senja" src={SENJA.src} alt="" width={SENJA.w} height={SENJA.h} loading="lazy" draggable={false} /><Bendera jumlah={8} lendut={40} /><Lampu /><P.HujanBunga butir={JATUH} jumlah={7} turun={[20, 38]} angin={8} /></>}>
          <TeksPenutup d={d.penutup} /><P.TombolUlang>Geser lagi pintunya</P.TombolUlang>
          <div className="kb-pamit"><P.Anjing /><P.Ayam /></div>
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriKebunSenja: EntriTemplate = { kode: 'kebun-senja', nama: 'Kebun Senja', Komponen: TemplateKebunSenja };
daftarkanTemplate(entriKebunSenja);
