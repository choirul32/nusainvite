import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { G } from './retak-emas/aset';
import { Acara, Bengkel, Mempelai, Petikan } from './retak-emas/bagian';
import * as P from './retak-emas/pulau';
import Panggung from './taman/panggung';

/* Template 35: "Retak Emas" (2026-12-25, docs/product/seri-abstrak.md).

   Keping porselen yang berbeda-beda disatukan tamu, dan emas cair mengisi sambungannya sampai menjadi satu
   bidang. Semua pecahan dihitung (retak.ts) dan dilukis di kanvas (glasir.ts); tulisannya selalu di
   porselen polos. */

export default function TemplateRetakEmas(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar re-akar" musik={props.tautan.musik} waktu={{ lagu: 3000, tuntas: 4900 }} waktuSingkat={{ lagu: 300, tuntas: 2600 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} belakang={<P.BidangSampul />} depan={<><P.KepingNama /><P.Hiasan apa="walet" kelas="re-di-kiri" /><P.Hiasan apa="merah" kelas="re-di-kanan" /></>} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={<P.Panel benih={2} motif={['kisi', 'bambu', 'sulur', 'ombak']} />}><Petikan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" kelas="re-susu" hias={<><P.Tepi benih={5} /><P.Hiasan apa="kupu" /></>}><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung" kelas="re-kobalt" hias={<P.Panel benih={8} motif={['sulur']} lebar={360} />}><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" kelas="re-koral" hias={<P.Panel benih={9} motif={['koral', 'koral', 'kisi']} luas={24000} />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami" kelas="re-susu" hias={<><P.Tepi benih={12} /><P.Hiasan apa="iris" /></>}><P.Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={<P.Panel benih={14} motif={['ombak', 'awan', 'bambu']} luas={22000} />}><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Sambung ubinnya" kelas="re-kain" hias={<P.Tepi benih={17} warna="#8191a6" />}><P.Sambung /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" kelas="re-kobalt" hias={<P.Panel benih={19} motif={['sulur', 'sulur', 'awan']} lebar={340} />}><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan" kelas="re-susu" hias={<><P.Tepi benih={22} /><P.Hiasan apa="ranting" /></>}><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<P.Panel benih={25} motif={['kisi', 'koral', 'awan', 'kisi']} />}><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<><Bengkel /><P.Tepi benih={27} warna="#d9d3c7" /></>}>
          <TeksPenutup d={d.penutup} /><P.TombolUlang>Satukan lagi kepingnya</P.TombolUlang>
        </Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriRetakEmas: EntriTemplate = { kode: 'retak-emas', nama: 'Retak Emas', Komponen: TemplateRetakEmas };
daftarkanTemplate(entriRetakEmas);
