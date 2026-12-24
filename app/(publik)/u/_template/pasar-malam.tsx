import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, FotoOrang, TeksOrang, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { G, HAMPAR, JATUH } from './pasar-malam/aset';
import { Acara, LayarTancap } from './pasar-malam/bagian';
import * as P from './pasar-malam/pulau';
import { susun } from './popup-jawa/susun';
import Panggung from './taman/panggung';

/* Template 28: "Pasar Malam Bunga" (2026-12-24, docs/product/seri-pesta.md).

   Tuas gardu ditarik, ratusan lampu menyala, dan tamu masuk ke pasar malam. Tiap bagian satu wahana yang
   bisa dimainkan; tanggal, tempat, dan rekening selalu terbaca tanpa main. */

const hampar = (geser: number) => <P.Hampar src={HAMPAR} geser={geser} />;

export default function TemplatePasarMalam(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      kelas="tm-akar pm-akar" musik={props.tautan.musik} waktu={{ lagu: 3400, tuntas: 5200 }} waktuSingkat={{ lagu: 300, tuntas: 2100 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<div className="tm-tanpa-ketuk"><Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<P.Pelataran />} /></div>}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={hampar(0.55)}><LayarTancap d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={hampar(0.1)}>
          <div className="tm-pasangan">
            {d.mempelai.map((o, i) => <article key={i}><P.Komidi nama={o.nama} balik={i === 1}><FotoOrang o={o} /></P.Komidi><TeksOrang o={o} /></article>)}
          </div>
        </Bagian>
        {terdekat ? <Bagian kunci="hitung" hias={hampar(0.4)}><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={hampar(0.7)}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <section className="ad-bagian ad-b-kisah" aria-label="Kisah kami"><P.Kereta kisah={d.kisah} /></section> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={hampar(0.35)}><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Lempar gelang"><P.Gelang /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={hampar(0.85)}><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={hampar(0.62)}><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" kelas="tm-tanpa-ketuk" hias={<><P.Puncak /><P.HujanBunga butir={JATUH} jumlah={9} turun={[24, 48]} angin={6} />{hampar(0.05)}</>}>
          <TeksPenutup d={d.penutup} /><P.BonekaKita /><P.TombolUlang>Nyalakan lampunya lagi</P.TombolUlang>
          <div className="pm-pamit"><P.Tokoh siapa="gulali" /><P.Tokoh siapa="burung" /></div>
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriPasarMalam: EntriTemplate = { kode: 'pasar-malam', nama: 'Pasar Malam Bunga', Komponen: TemplatePasarMalam };
daftarkanTemplate(entriPasarMalam);
