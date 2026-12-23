import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import HitungMundur from './HitungMundur';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, Kisah, Mempelai, Penutup, Ruang } from './galeri-seni/bagian';
import FotoBingkai from './galeri-seni/foto-bingkai';
import Galeri from './galeri-seni/galeri';
import Kado from './galeri-seni/kado';
import Kerangka from './galeri-seni/kerangka';
import Rsvp from './galeri-seni/rsvp';
import Ucapan from './galeri-seni/ucapan';
import './galeri-seni/dasar.css';
import './galeri-seni/balai.css';
import './galeri-seni/bagian.css';
import './galeri-seni/form.css';

/* Template 15: Galeri Seni (konsep baru dari demo mandiri, 2026-12-23).

   Tamu menyusuri museum gelap dengan senter sampai menemukan lukisan mempelai, lalu lampu menyala.
   Foto sampul dan potret dilukis ulang di peramban, ucapan menjadi plakat, dan tamu bisa ikut melukis.
   Pemetaan data dan pengiriman form memakai modul Pop-up Jawa. Bagian yang datanya kosong tidak dirender. */

export default function TemplateGaleriSeni(props: UndanganProps) {
  const d = susun(props);
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const utama = d.acara?.sesi.find((s) => s.id === depan?.id) ?? d.acara?.sesi[0];
  const tamu = props.tamu?.nama ?? null;
  const tanggal = utama?.tanggal ?? '';
  const hitungan = depan ? <div className="gs-hitungan"><HitungMundur target={depan.mulai} label={depan.nama} /></div> : null;
  return (
    <Kerangka
      judul={d.judul} tanggal={tanggal} tempat={utama?.lokasi ?? ''} inisial={d.sampul.inisial.replace('·', ' & ')}
      foto={props.acara.fotoSampul ? props.tautan.foto('sampul') : null} tamu={tamu}
      musik={props.tautan.musik} langsungJadi={Boolean(props.statusRsvp || props.statusUcapan)}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        <Ruang kunci="mempelai" judul="Undangan">
          <Mempelai orang={d.mempelai} tamu={tamu} kutipan={d.kutipan} hitungan={hitungan} />
        </Ruang>
        {d.acara ? <Ruang kunci="acara" judul="Waktu dan tempat" kelas="gs-merah"><Acara d={d.acara} /></Ruang> : null}
        {d.kisah.length > 0 ? <Ruang kunci="kisah" judul="Perjalanan kami"><Kisah kisah={d.kisah} /></Ruang> : null}
        {d.galeri.length > 0 ? <Ruang kunci="galeri" judul="Galeri" kelas="gs-biru"><Galeri foto={d.galeri} /></Ruang> : null}
        {d.rsvp ? <Ruang kunci="rsvp" judul="Konfirmasi hadir"><Rsvp d={d.rsvp} adaDoa={d.ucapan !== null} /></Ruang> : null}
        {d.ucapan ? <Ruang kunci="ucapan" judul="Buku tamu" kelas="gs-merah"><Ucapan d={d.ucapan} /></Ruang> : null}
        <Ruang kunci="potret" judul="Potret Anda" kelas="gs-biru"><FotoBingkai isi={{ tamu, pasangan: d.penutup.pasangan, tanggal }} /></Ruang>
        {d.kado ? <Ruang kunci="kado" judul="Tanda kasih"><Kado d={d.kado} /></Ruang> : null}
        <Penutup d={d.penutup} />
      </main>
      <footer className="gs-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Kerangka>
  );
}

export const entriGaleriSeni: EntriTemplate = { kode: 'galeri-seni', nama: 'Galeri Seni', Komponen: TemplateGaleriSeni };
daftarkanTemplate(entriGaleriSeni);
