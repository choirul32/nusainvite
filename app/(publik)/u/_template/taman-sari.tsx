import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, Bagian, Celah, Dermaga, Mempelai, Penutup } from './taman-sari/bagian';
import Galeri from './taman-sari/galeri';
import Kado from './taman-sari/kado';
import Kerangka from './taman-sari/kerangka';
import Kisah from './taman-sari/kisah';
import Kolam from './taman-sari/kolam';
import Perahu from './taman-sari/perahu';
import Rsvp from './taman-sari/rsvp';
import './taman-sari/dasar.css';
import './taman-sari/kolam.css';
import './taman-sari/bagian.css';
import './taman-sari/form.css';

/* Template 13: Taman Sari (versi gouache, 2026-12-24).

   Tamu membuka pintu gapura ke kolam keraton: nama saat senja, jadwal saat malam, lalu tiap ucapan
   menjadi lilin yang mengapung. Setelah itu perahu menyusuri kanal dari tempat ke tempat sampai
   merapat di dermaga RSVP; penutup terjadi saat fajar. Air dan pantulan digambar satu shader WebGL. Pemetaan data dan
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
          <div className="ts-kanal">
            <Perahu />
            <Celah teratai={2} />
            <Bagian kunci="mempelai" judul="Kedua mempelai">
              <Mempelai orang={d.mempelai} panggilan={[d.judul.nama1, d.judul.nama2]} tamu={props.tamu?.nama ?? null} kutipan={d.kutipan} />
            </Bagian>
            <Celah teratai={1} />
            {d.acara ? (
              <>
                <Bagian kunci="acara" judul="Hari pernikahan" kelas="ts-terang">
                  <Acara d={d.acara} depan={depan && { mulai: depan.mulai, nama: depan.nama }} />
                </Bagian>
                <Celah teratai={2} />
              </>
            ) : null}
            {d.kisah.length > 0 ? <><Bagian kunci="kisah" judul="Kisah kami" kelas="ts-lorong"><Kisah kisah={d.kisah} /></Bagian><Celah teratai={1} /></> : null}
            {d.galeri.length > 0 ? <><Bagian kunci="galeri" judul="Potongan waktu" kelas="ts-cermin"><Galeri foto={d.galeri} /></Bagian><Celah teratai={2} /></> : null}
            {d.rsvp ? (
              <>
                <Bagian kunci="rsvp" judul="Konfirmasi hadir" kelas="ts-terang ts-lantai"><Rsvp d={d.rsvp} adaDoa={d.ucapan !== null} /></Bagian>
                <Dermaga />
              </>
            ) : null}
          </div>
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
