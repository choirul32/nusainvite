/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, TeksPenutup } from './adat/umum';
import { G, HAMPAR, JATUH, SENJA } from './gerbang-cahaya/aset';
import { Acara, Kisah, Lembar, Mempelai } from './gerbang-cahaya/bagian';
import * as P from './gerbang-cahaya/pulau';
import { KacaUjung, Lantai } from './gerbang-cahaya/sampul';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 29: "Gerbang Cahaya" (2026-12-24, docs/product/seri-laris.md).

   Tamu memutar tiga cincin ukiran sampai polanya menyatu, pintu terbuka, dan cahaya kaca patri mewarnai
   undangan dari pagi sampai senja. Tanpa sosok di ilustrasi dan tanpa ayat selain yang ditulis di dasbor. */

const hampar = (geser: number) => <P.Hampar src={HAMPAR} geser={geser} />;

export default function TemplateGerbangCahaya(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar gc-akar" musik={props.tautan.musik} waktu={{ lagu: 3000, tuntas: 5400 }} waktuSingkat={{ lagu: 300, tuntas: 2600 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<KacaUjung />} depan={<Lantai />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={<P.Cahaya x={86} y={16} u={330} geser={[60, 90]} />}><Lembar d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={<><P.Cahaya x={8} y={26} u={420} geser={[-50, 120]} />{hampar(0.1)}</>}><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung" hias={<P.Cahaya x={96} y={70} u={360} geser={[50, -80]} kuat={0.42} />}><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<><P.Cahaya x={4} y={12} u={380} geser={[-40, 160]} /><P.Cahaya x={98} y={70} u={420} geser={[40, 120]} putar={-60} />{hampar(0.6)}</>}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={<P.Cahaya x={94} y={24} u={400} geser={[60, 150]} />}><P.Galeri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir"><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan" hias={<P.Cahaya x={6} y={76} u={400} geser={[-50, 120]} rona="senja" kuat={0.4} />}><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<><P.Cahaya x={92} y={18} u={420} geser={[50, 140]} rona="senja" kuat={0.55} />{hampar(0.35)}</>}><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<><img className="gc-senja" src={SENJA.src} alt="" width={SENJA.w} height={SENJA.h} loading="lazy" draggable={false} /><i className="gc-senja-atas" aria-hidden="true" /><P.Cahaya x={50} y={82} u={520} geser={[0, 60]} rona="senja" kuat={0.5} /><P.HujanBunga butir={JATUH} jumlah={9} turun={[22, 44]} angin={6} />{hampar(0.05)}</>}>
          <TeksPenutup d={d.penutup} /><P.TombolUlang>Buka lagi pintunya</P.TombolUlang>
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriGerbangCahaya: EntriTemplate = { kode: 'gerbang-cahaya', nama: 'Gerbang Cahaya', Komponen: TemplateGerbangCahaya };
daftarkanTemplate(entriGerbangCahaya);
