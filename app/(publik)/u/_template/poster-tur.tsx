import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import HitungMundur from './HitungMundur';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, Bagian, Kisah, Mempelai, Penutup } from './poster-tur/bagian';
import Galeri from './poster-tur/galeri';
import Kado from './poster-tur/kado';
import Kerangka from './poster-tur/kerangka';
import Rsvp from './poster-tur/rsvp';
import Ucapan from './poster-tur/ucapan';
import './poster-tur/dasar.css';
import './poster-tur/poster.css';
import './poster-tur/bagian.css';
import './poster-tur/form.css';

/* Template 14: Poster Tur (konsep baru dari demo mandiri, 2026-12-23).

   Tamu menyablon posternya sendiri: satu tarikan rakel untuk tinta merah, satu untuk hitam. Semua foto
   dicetak halftone di kanvas, dan ucapan menjadi stiker di dinding. Pemetaan data dan pengiriman form
   memakai modul Pop-up Jawa. Bagian yang datanya kosong tidak dirender. */

export default function TemplatePosterTur(props: UndanganProps) {
  const d = susun(props);
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const utama = d.acara?.sesi.find((s) => s.id === depan?.id) ?? d.acara?.sesi[0];
  return (
    <Kerangka
      judul={d.judul} tanggal={utama?.tanggal ?? ''} tempat={utama?.lokasi ?? ''}
      foto={props.acara.fotoSampul ? props.tautan.foto('sampul') : null} tamu={props.tamu?.nama ?? null}
      musik={props.tautan.musik} langsungJadi={Boolean(props.statusRsvp)}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {depan ? <div className="sn-hitungan"><HitungMundur target={depan.mulai} label={depan.nama} /></div> : null}
        <Bagian kunci="mempelai" judul="Dua nama, satu poster" kelas="sn-tinta">
          <Mempelai orang={d.mempelai} panggilan={[d.judul.nama1, d.judul.nama2]} tamu={props.tamu?.nama ?? null} kutipan={d.kutipan} />
        </Bagian>
        {d.acara ? <Bagian kunci="acara" judul="Setlist" kelas="sn-merahan"><Acara d={d.acara} pasangan={d.penutup.pasangan} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Tanggal tur kami" kelas="sn-tinta"><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri"><Galeri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" kelas="sn-kertas-2"><Rsvp d={d.rsvp} adaDoa={d.ucapan !== null} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Dinding ucapan" kelas="sn-tinta sn-tembok"><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih"><Kado d={d.kado} /></Bagian> : null}
        <Penutup d={d.penutup} />
      </main>
      <footer className="sn-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Kerangka>
  );
}

export const entriPosterTur: EntriTemplate = { kode: 'poster-tur', nama: 'Poster Tur', Komponen: TemplatePosterTur };
daftarkanTemplate(entriPosterTur);
