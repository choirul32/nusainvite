import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import Kerangka from './bunga/kerangka';
import { Acara, Bagian, Kisah, Kutipan, Mempelai, Penutup, Sampul } from './bunga/bagian';
import Galeri from './bunga/galeri';
import Kado from './bunga/kado';
import Rsvp from './bunga/rsvp';
import Ucapan from './bunga/ucapan';
import './bunga/dasar.css';
import './bunga/pintu.css';
import './bunga/bagian.css';
import './bunga/form.css';

/* Template 3: Bunga, "Merangkai Buket" (desain ulang 2026-12-23).

   Kertas bungkus dibuka, lalu tiap bagian menambah satu jenis bunga ke buket kecil di pojok. Di RSVP
   buketnya tampil besar; tamu yang hadir mengikat pitanya. Ilustrasi gouache per tangkai di /bunga/.
   Pemetaan data dan pengiriman form memakai modul Pop-up Jawa. Bagian kosong tidak dirender. */

export default function TemplateBunga(props: UndanganProps) {
  const d = susun(props);
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  return (
    <Kerangka sampul={d.sampul} musik={props.tautan.musik} adaRsvp={d.rsvp !== null}>
      <main aria-label={`Undangan ${d.judul.nama1} & ${d.judul.nama2}`}>
        <Sampul d={d.judul} />
        {d.kutipan ? <Kutipan d={d.kutipan} /> : null}
        <Bagian kunci="mempelai" bunga="peoni" judul="Kedua mempelai"><Mempelai orang={d.mempelai} panggilan={[d.judul.nama1, d.judul.nama2]} /></Bagian>
        {d.acara ? (
          <Bagian kunci="acara" bunga="sedap-malam" judul="Hari bahagia" kanan>
            <Acara d={d.acara} depan={depan && { mulai: depan.mulai, nama: depan.nama }} />
          </Bagian>
        ) : null}
        {d.kisah.length > 0 ? <Bagian kunci="kisah" bunga="anggrek" judul="Kisah kami"><Kisah kisah={d.kisah} /></Bagian> : null}
        {d.galeri.length > 0 ? <Bagian kunci="galeri" bunga="krisan" judul="Kenangan" kanan><Galeri foto={d.galeri} /></Bagian> : null}
        {d.kado ? <Bagian kunci="kado" bunga="lili" judul="Tanda kasih"><Kado d={d.kado} /></Bagian> : null}
        {d.rsvp ? (
          <section className="bk-bagian bk-rsvp" id="bk-rsvp" data-bunga="baby" aria-labelledby="bk-j-rsvp">
            <div className="bk-kolom">
              <h2 id="bk-j-rsvp">Ikat buketnya</h2>
              <Rsvp d={d.rsvp} tanggal={d.judul.tanggal} />
            </div>
          </section>
        ) : null}
        {d.ucapan ? (
          <section className="bk-bagian bk-ucapan" id="bk-ucapan" aria-labelledby="bk-j-ucapan">
            <div className="bk-kolom">
              <h2 id="bk-j-ucapan">Kartu ucapan</h2>
              <Ucapan d={d.ucapan} />
            </div>
          </section>
        ) : null}
        <Bagian kunci="penutup" bunga="eukaliptus" judul="Terima kasih" kanan><Penutup d={d.penutup} /></Bagian>
      </main>
      <footer className="bk-kaki">Nusainvite · <Link href="/privasi">Kebijakan privasi</Link></footer>
    </Kerangka>
  );
}

export const entriBunga: EntriTemplate = { kode: 'bunga', nama: 'Merangkai Buket', Komponen: TemplateBunga };
daftarkanTemplate(entriBunga);
