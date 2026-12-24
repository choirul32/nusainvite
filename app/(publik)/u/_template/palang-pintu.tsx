import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import Akar, { TombolUlang } from './adat/akar';
import { Bagian, TeksPenutup } from './adat/umum';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import Arak from './palang-pintu/arak';
import { Acara, Komik, Label, Mempelai, Pamit, Semak } from './palang-pintu/bagian';
import Hitung from './palang-pintu/hitung';
import Jendela from './palang-pintu/jendela';
import Kado from './palang-pintu/kado';
import Panggung from './palang-pintu/panggung';
import Pintu from './palang-pintu/pintu';
import Rsvp from './palang-pintu/rsvp';
import Ucapan from './palang-pintu/ucapan';
import { susun } from './popup-jawa/susun';
import './adat/dasar.css';
import './palang-pintu/dasar.css';
import './palang-pintu/gerak.css';
import './palang-pintu/isi.css';

/* Template 21: Betawi "Palang Pintu" (2026-12-24, docs/product/seri-adat.md).

   Jawara menjaga pintu dan melempar pantun; tamu membalas, petasan renceng meledak, pintu terbuka ke
   ondel-ondel dan kembang kelapa. Bergaya litografi label petasan. Bagian kosong tidak dirender. */

const WAKTU = { lagu: 4300, tuntas: 5400 };
const WAKTU_SINGKAT = { lagu: 300, tuntas: 1900 };

export default function TemplatePalangPintu(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <Akar
      kelas="pp-akar" musik={props.tautan.musik} waktu={WAKTU} waktuSingkat={WAKTU_SINGKAT} selaluPenuh={Boolean(props.pratinjau)}
      pintu={<Pintu d={d.sampul} />} panggung={<Panggung judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan"><Label d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" hias={<Semak />}><Mempelai orang={d.mempelai} /></Bagian>
        {depan ? <Bagian kunci="hitung"><Hitung target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" hias={<Semak sisi="kanan" />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami" hias={<Arak />}><Komik kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><Jendela foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" hias={<Semak sisi="kiri" />}><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan"><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" hias={<Semak />}><Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup"><TeksPenutup d={d.penutup} /><TombolUlang>Ulangi palang pintunya</TombolUlang><Pamit /></Bagian>
      </main>
      <footer className="ad-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Akar>
  );
}

export const entriPalangPintu: EntriTemplate = { kode: 'palang-pintu', nama: 'Betawi Palang Pintu', Komponen: TemplatePalangPintu };
daftarkanTemplate(entriPalangPintu);
