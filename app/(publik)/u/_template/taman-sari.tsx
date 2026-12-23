import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, Bagian, Kisah, Mempelai, Penutup } from './taman-sari/bagian';
import Galeri from './taman-sari/galeri';
import Kado from './taman-sari/kado';
import Kerangka from './taman-sari/kerangka';
import Kolam from './taman-sari/kolam';
import Rsvp from './taman-sari/rsvp';
import './taman-sari/dasar.css';
import './taman-sari/kolam.css';
import './taman-sari/bagian.css';
import './taman-sari/form.css';

/* Template 13: Taman Sari (port dari demo mandiri public/taman-sari/, 2026-12-23).

   Tamu masuk lewat gapura ke kolam keraton: nama saat senja, jadwal saat malam, lalu tiap ucapan
   menjadi lilin yang mengapung. Air dan pantulan digambar satu shader WebGL. Pemetaan data dan
   pengiriman form memakai modul Pop-up Jawa. Bagian yang datanya kosong tidak dirender. */

export default function TemplateTamanSari(props: UndanganProps) {
  const d = susun(props);
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const utama = d.acara?.sesi.find((s) => s.id === depan?.id) ?? d.acara?.sesi[0];
  return (
    <Kerangka tamu={d.sampul.tamu} musik={props.tautan.musik}>
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        <Kolam judul={d.judul} tanggal={utama?.tanggal ?? ''} acara={d.acara} ucapan={d.ucapan} />
        <div className="ts-lanjut">
          <Bagian kunci="mempelai" judul="Kedua mempelai">
            <Mempelai orang={d.mempelai} panggilan={[d.judul.nama1, d.judul.nama2]} tamu={props.tamu?.nama ?? null} kutipan={d.kutipan} />
          </Bagian>
          <div className="ts-tegel" aria-hidden="true" />
          {d.acara ? (
            <Bagian kunci="acara" judul="Hari pernikahan" kelas="ts-terang">
              <Acara d={d.acara} depan={depan && { mulai: depan.mulai, nama: depan.nama }} />
            </Bagian>
          ) : null}
          {d.kisah.length > 0 ? <Bagian kunci="kisah" judul="Kisah kami"><Kisah kisah={d.kisah} /></Bagian> : null}
          {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Potongan waktu" kelas="ts-bata"><Galeri foto={d.galeri} /></Bagian> : null}
          {d.rsvp ? (
            <Bagian kunci="rsvp" judul="Konfirmasi hadir" kelas="ts-lantai"><Rsvp d={d.rsvp} adaDoa={d.ucapan !== null} /></Bagian>
          ) : null}
          {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" kelas="ts-terang"><Kado d={d.kado} /></Bagian> : null}
          <Penutup d={d.penutup} />
        </div>
      </main>
      <footer className="ts-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Kerangka>
  );
}

export const entriTamanSari: EntriTemplate = { kode: 'taman-sari', nama: 'Taman Sari', Komponen: TemplateTamanSari };
daftarkanTemplate(entriTamanSari);
