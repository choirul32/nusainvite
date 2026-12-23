import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Kerangka from './jawa/kerangka';
import { Acara, AdeganSiraman, Bagian, Kisah, Kutipan, Mempelai, Midodareni, Penutup, Sampul } from './jawa/bagian';
import { Gambar } from './jawa/gambar';
import Panggih from './jawa/panggih';
import Galeri from './jawa/galeri';
import Kado from './jawa/kado';
import Rsvp from './jawa/rsvp';
import Ucapan from './jawa/ucapan';
import './jawa/dasar.css';
import './jawa/pintu.css';
import './jawa/adegan.css';
import './jawa/bagian.css';
import './jawa/form.css';

/* Template 4: Prosesi Jawa (desain ulang 2026-12-23).

   Tirai janur disibak, lalu tiap bagian undangan memakai benda satu prosesi adat: siraman, midodareni,
   ijab, panggih, dulangan, dodol dawet, kacar-kucur, sungkeman. Ilustrasi gaya cap batik di /jawa/.
   Pemetaan data dan pengiriman form memakai modul Pop-up Jawa. Bagian kosong tidak dirender. */

export default function TemplateJawa(props: UndanganProps) {
  const d = susun(props);
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const panggilan: [string, string] = [d.judul.nama1, d.judul.nama2];
  return (
    <Kerangka sampul={d.sampul} musik={props.tautan.musik}>
      <main aria-label={`Undangan ${d.judul.nama1} & ${d.judul.nama2}`}>
        <Sampul d={d.judul} />
        {d.kutipan ? <Kutipan d={d.kutipan} /> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" adegan={<AdeganSiraman />}><Mempelai orang={d.mempelai} panggilan={panggilan} /></Bagian>
        {depan ? <Bagian kunci="hitung" judul="Menanti harinya"><Midodareni target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Hari bahagia" adegan={<Gambar nama="cincin" kelas="pr-cincin" />}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Panggih nama={panggilan} /><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Kenangan" adegan={<Gambar nama="tampah" kelas="pr-tampah" />}><Galeri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir"><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" adegan={<Gambar nama="kacar" kelas="pr-kacar" />}><Kado d={d.kado} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa restu" adegan={<Gambar nama="sungkem" kelas="pr-sungkem" />}><Ucapan d={d.ucapan} /></Bagian> : null}
        <Penutup d={d.penutup} />
      </main>
      <footer className="pr-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Kerangka>
  );
}

export const entriJawa: EntriTemplate = { kode: 'jawa', nama: 'Prosesi Jawa', Komponen: TemplateJawa };
daftarkanTemplate(entriJawa);
