import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import HitungMundur from './HitungMundur';
import { sesiTerdekat } from './layar';
import { susun } from './popup-jawa/susun';
import { Acara, Belakang, DaftarIsi, Kisah, Mempelai } from './sampul-majalah/bagian';
import Buku, { type Halaman } from './sampul-majalah/buku';
import FotoSampul from './sampul-majalah/foto-sampul';
import Galeri from './sampul-majalah/galeri';
import Kado from './sampul-majalah/kado';
import Rsvp from './sampul-majalah/rsvp';
import Sampul from './sampul-majalah/sampul';
import Silang from './sampul-majalah/silang';
import Ucapan from './sampul-majalah/ucapan';
import { kataUndangan, susunTekaTeki } from './sampul-majalah/teka-teki';
import './sampul-majalah/dasar.css';
import './sampul-majalah/sampul.css';
import './sampul-majalah/halaman.css';
import './sampul-majalah/form.css';

/* Template 16: Sampul Majalah (desain ulang + port dari demo mandiri, 2026-12-23).

   Majalah terbungkus plastik: tamu menarik pita sobek, lalu membalik halaman ke samping. Nama mempelai
   berada di belakang foto mereka (potongan tanpa latar dari dasbor, slot p1/p2). Pemetaan data dan
   pengiriman form memakai modul Pop-up Jawa. Bagian yang datanya kosong tidak menjadi halaman. */

export default function TemplateSampulMajalah(props: UndanganProps) {
  const d = susun(props);
  const a = props.acara;
  const foto = props.tautan.foto;
  const depan = sesiTerdekat(props.sesi, new Date(props.sekarangIso));
  const utama = d.acara?.sesi.find((s) => s.id === depan?.id) ?? d.acara?.sesi[0];
  const tamu = props.tamu?.nama ?? null;
  const tanggal = utama?.tanggal ?? '';
  const potong: [string, string] | null = a.potongMempelai1 && a.potongMempelai2 ? [foto('p1'), foto('p2')] : null;
  const silang = susunTekaTeki(kataUndangan({ nama1: d.judul.nama1, nama2: d.judul.nama2, tanggal, sesi: props.sesi.map((s) => s.nama) }));
  const [i1 = '', i2 = ''] = d.sampul.inisial.split('·');

  const isi: Halaman[] = [{ kunci: 'mempelai', nama: 'Bintang edisi ini', isi: <Mempelai orang={d.mempelai} /> }];
  if (d.acara) isi.push({ kunci: 'acara', nama: 'Waktu dan tempat', kelas: 'mj-bg-biru', isi: <Acara d={d.acara} /> });
  if (d.kisah.length > 0) isi.push({ kunci: 'kisah', nama: 'Kisah kami', kelas: 'mj-bg-tinta', isi: <Kisah kisah={d.kisah} /> });
  if (d.galeri.length > 0) isi.push({ kunci: 'galeri', nama: 'Di balik layar', isi: <Galeri foto={d.galeri} /> });
  if (d.rsvp) isi.push({ kunci: 'rsvp', nama: 'Konfirmasi hadir', kelas: 'mj-bg-biru', isi: <><h2>Kartu langganan</h2><div className="mj-kartu"><Rsvp d={d.rsvp} adaDoa={d.ucapan !== null} /></div></> });
  if (d.ucapan) isi.push({ kunci: 'ucapan', nama: 'Surat pembaca', isi: <Ucapan d={d.ucapan} /> });
  isi.push({ kunci: 'tamu', nama: 'Giliran Anda di sampul', kelas: 'mj-bg-muda', isi: <FotoSampul isi={{ tamu, pasangan: d.penutup.pasangan, tanggal }} /> });
  if (silang) isi.push({ kunci: 'silang', nama: 'Teka-teki silang', isi: <Silang d={silang} /> });
  if (d.kado) isi.push({ kunci: 'kado', nama: 'Tanda kasih', isi: <Kado d={d.kado} /> });

  const halaman: Halaman[] = [
    {
      kunci: 'sampul', nama: `Sampul: ${d.penutup.pasangan}`,
      isi: <Sampul judul={d.judul} tanggal={tanggal} tamu={tamu} inisial={[i1, i2]} potong={potong} foto={a.fotoSampul ? foto('sampul') : a.fotoMempelai1 ? foto('m1') : null} />,
    },
    {
      kunci: 'isi', nama: 'Daftar isi',
      isi: (
        <DaftarIsi
          tamu={tamu} kutipan={d.kutipan} daftar={isi.map((h, i) => ({ kunci: h.kunci, nama: h.nama, no: i + 3 }))}
          hitungan={depan ? <div className="mj-hitungan"><HitungMundur target={depan.mulai} label={depan.nama} /></div> : null}
        />
      ),
    },
    ...isi,
    { kunci: 'belakang', nama: 'Sampul belakang', kelas: 'mj-bg-biru', isi: <Belakang d={d.penutup} /> },
  ];
  return <Buku halaman={halaman} musik={props.tautan.musik} mulaiDi={props.statusRsvp ? 'rsvp' : props.statusUcapan ? 'ucapan' : null} />;
}

export const entriSampulMajalah: EntriTemplate = { kode: 'sampul-majalah', nama: 'Sampul Majalah', Komponen: TemplateSampulMajalah };
daftarkanTemplate(entriSampulMajalah);
