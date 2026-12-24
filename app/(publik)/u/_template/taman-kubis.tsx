import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { Bagian, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { G } from './taman-kubis/aset';
import { Acara, Kisah, Mempelai, Petikan } from './taman-kubis/bagian';
import * as P from './taman-kubis/pulau';
import Panggung from './taman/panggung';

/* Template 36: "Taman Seribu Sudut" (2026-12-25, docs/product/seri-abstrak.md).

   Lukisan cat minyak yang dibelah menjadi delapan puluh bidang. Tamu menyapu bidang yang berserakan sampai menjadi
   dua wajah, lalu bidang yang sama terus menyusun diri menjadi jendela, buket, burung, rumah, dan seterusnya
   mengikuti guliran (arus.tsx). Tulisan selalu di kertas polos. */

export default function TemplateTamanKubis(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const terdekat = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <P.Akar
      pintuUtama kelas="tm-akar tk-akar" musik={props.tautan.musik} waktu={{ lagu: 3700, tuntas: 5300 }} waktuSingkat={{ lagu: 300, tuntas: 2500 }} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<P.Pintu d={d.sampul} />}
      panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} g={G} Hampar={P.Hampar} HujanBunga={P.HujanBunga} depan={<P.KakiSampul />} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" hias={<P.Latar benih={2} warna={['#c9912e', '#d3a03f', '#bb7f22']} isi={['daun', 'papan', 'tulang', 'arsir']} />}><P.Jangkar lukis="jendela" /><Petikan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={<P.Latar benih={5} warna={['#c98b84', '#d39a90', '#bb7770']} isi={['ketupat', 'segi', 'jalur', 'arsir']} />}><P.Jangkar lukis="buket" /><Mempelai d={d.mempelai} /></Bagian>
        {terdekat ? <Bagian kunci="hitung" hias={<P.Latar benih={8} warna={['#1d2c4d', '#25365c', '#17233f']} isi={['liku', 'segi', 'daun', 'tulang']} />}><P.Jangkar lukis="burung" /><P.Hitung target={terdekat.mulai} label={terdekat.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<P.Latar benih={11} warna={['#b4512f', '#be5e39', '#a24527']} isi={['arsir', 'papan', 'liku', 'jalur']} />}><P.Jangkar lukis="rumah" /><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami" hias={<P.Latar benih={14} warna={['#ead9b6', '#f2e5c8', '#dcc798']} isi={['jalur', 'rumput', 'ketupat', 'daun']} />}><P.Jangkar lukis="gitar" kelas="tk-tinggi" /><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" hias={<P.Latar benih={17} warna={['#5b6332', '#666e3a', '#4d5529']} isi={['rumput', 'tulang', 'papan', 'segi']} />}><P.Jangkar lukis="meja" /><P.Galeri foto={d.galeri} /></Bagian> : null}
        <Bagian kunci="main" judul="Buat lukisan Anda" hias={<P.Latar benih={20} warna={['#4a2b3d', '#57344a', '#3f2434']} isi={['segi', 'ketupat', 'tulang', 'daun']} />}><P.Karya nama={props.tamu?.nama ?? 'tamu'} /></Bagian>
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={<P.Latar benih={23} warna={['#c9912e', '#bb7f22', '#d3a03f']} isi={['papan', 'liku', 'daun', 'jalur']} />}><P.Jangkar lukis="pintu" /><P.Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan" hias={<P.Latar benih={26} warna={['#1d2c4d', '#17233f', '#25365c']} isi={['segi', 'jalur', 'liku', 'arsir']} />}><P.Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<P.Latar benih={29} warna={['#c98b84', '#bb7770', '#d39a90']} isi={['ketupat', 'daun', 'arsir', 'segi']} />}><P.Jangkar lukis="kado" /><P.Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" hias={<><P.Latar benih={32} warna={['#7b4a5b', '#5a3550', '#8f5963']} isi={['liku', 'segi', 'daun', 'ketupat']} /><P.Senja /></>}><P.Kertas benih={44} isi={['liku', 'arsir', 'ketupat', 'daun']} kelas="tk-akhir"><TeksPenutup d={d.penutup} /><P.TombolUlang>Susun lagi dari awal</P.TombolUlang></P.Kertas></Bagian>
        <P.Arus />
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
      <P.Ketuk />
    </P.Akar>
  );
}

export const entriTamanKubis: EntriTemplate = { kode: 'taman-kubis', nama: 'Taman Seribu Sudut', Komponen: TemplateTamanKubis };
daftarkanTemplate(entriTamanKubis);
