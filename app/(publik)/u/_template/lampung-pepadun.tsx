import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { PEPADUN } from './lampung/adat';
import { Acara, Bagian, Kisah, Kutipan, Mempelai, Penutup } from './lampung/bagian';
import Galeri from './lampung/galeri';
import Kado from './lampung/kado';
import Kerangka from './lampung/kerangka';
import Menanti from './lampung/menanti';
import { PITA_ANYAM, PITA_KETUPAT, PITA_UTAMA } from './lampung/motif';
import Panggung from './lampung/panggung';
import Rsvp from './lampung/rsvp';
import Ucapan from './lampung/ucapan';
import './lampung/dasar.css';
import './lampung/isi.css';
import './lampung/gerak.css';

/* Template 17: Lampung Pepadun "Kain Tapis" (2026-12-24).

   Siger diketuk, tapis tersulam lalu tersibak, penari dan payung masuk, mempelai berdiri di bawah siger.
   Isinya satu kain panjang berpita motif. RSVP menyulam nama tamu, tiap ucapan menjadi motif. Pemetaan
   data dan pengiriman form memakai modul Pop-up Jawa. Bagian kosong tidak dirender. */

export default function TemplateLampungPepadun(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const biasa = a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <Kerangka
      adat={PEPADUN} sampul={d.sampul} musik={props.tautan.musik} selaluPenuh={Boolean(props.pratinjau)}
      panggung={<Panggung adat={PEPADUN} judul={d.judul} foto={{ potong, biasa, inisial: d.sampul.inisial }} />}
    >
      <main aria-label={`Undangan ${d.penutup.pasangan}`}>
        {d.kutipan ? <Bagian kunci="kutipan" pita={PITA_ANYAM}><Kutipan d={d.kutipan} /></Bagian> : null}
        <Bagian kunci="mempelai" judul="Kedua mempelai" pita={PITA_UTAMA}><Mempelai orang={d.mempelai} /></Bagian>
        {depan ? <Bagian kunci="hitung" pita={PITA_KETUPAT} gelap><Menanti target={depan.mulai} label={depan.nama} /></Bagian> : null}
        {d.acara ? <Bagian kunci="acara" judul="Waktu dan tempat" pita={PITA_ANYAM}><Acara d={d.acara} /></Bagian> : null}
        {d.kisah.length > 0 ? (
          <Bagian kunci="kisah" judul="Kisah kami" pita={PITA_UTAMA} gelap>
            <p className="lp-pengantar">Segitiga di kain ini adalah pucuk rebung, tunas bambu yang kekuatannya tumbuh dari dalam.</p>
            <Kisah kisah={d.kisah} />
          </Bagian>
        ) : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" judul="Galeri" pita={PITA_KETUPAT}><Galeri foto={d.galeri} /></Bagian> : null}
        {d.rsvp ? <Bagian kunci="rsvp" judul="Konfirmasi hadir" pita={PITA_UTAMA} gelap><Rsvp d={d.rsvp} /></Bagian> : null}
        {d.ucapan ? <Bagian kunci="ucapan" judul="Doa dan ucapan" pita={PITA_ANYAM}><Ucapan d={d.ucapan} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" judul="Tanda kasih" pita={PITA_KETUPAT}><Kado d={d.kado} /></Bagian> : null}
        <Bagian kunci="penutup" pita={PITA_UTAMA} gelap><Penutup d={d.penutup} /></Bagian>
      </main>
      <footer className="lp-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Kerangka>
  );
}

export const entriLampungPepadun: EntriTemplate = { kode: 'lampung-pepadun', nama: 'Lampung Pepadun', Komponen: TemplateLampungPepadun };
daftarkanTemplate(entriLampungPepadun);
