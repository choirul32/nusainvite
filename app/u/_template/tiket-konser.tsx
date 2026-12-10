import type { UndanganProps } from '../../../lib/undangan-props.ts';
import { daftarkanTemplate, type EntriTemplate } from './index';
import Konser, { type DataKonser, type SesiKonser } from './tiket-konser/Konser';
import './tiket-konser/konser.css';

/* Template 4: Tiket Konser — "Malam Konser".
   Bagian ini yang menyentuh data; komponen klien di tiket-konser/Konser.tsx hanya menerima
   teks dan URL yang sudah jadi (serializable), termasuk URL foto karena `tautan.foto` adalah
   fungsi dan tidak boleh menyeberang ke client component.

   Tanggal/jam dihitung di sini, bukan di klien: server Vercel berzona UTC, jadi semua
   tampilan waktu dipatok ke WIB agar tidak bergeser satu hari. */

function tanggalPendek(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: '2-digit', timeZone: 'Asia/Jakarta' })
      .format(new Date(iso))
      .replace(/\./g, '')
      .toUpperCase();
  } catch {
    return '--';
  }
}

function jamWib(iso: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'Asia/Jakarta' }).format(new Date(iso));
  } catch {
    return '--:--';
  }
}

function tambahJam(iso: string, jam: number): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Date(d.getTime() + jam * 3_600_000).toISOString();
}

export default function TemplateTiketKonser(p: UndanganProps) {
  const a = p.acara;

  const sesi: SesiKonser[] = p.sesi.map((s) => ({
    id: s.id,
    nama: s.nama,
    waktuTeks: s.waktuTeks,
    tanggalPendek: tanggalPendek(s.mulai),
    jam: jamWib(s.mulai),
    mulai: s.mulai,
    selesai: tambahJam(s.mulai, 2),
    lokasi: s.lokasi,
    jawaban: s.jawaban,
  }));

  const data: DataKonser = {
    nama1: a.nama1,
    nama2: a.nama2,
    tagline: a.tagline,
    quoteTeks: a.quoteTeks,
    quoteSumber: a.quoteSumber,
    mempelai1: a.mempelai1,
    mempelai2: a.mempelai2,
    tamu: p.tamu
      ? { nama: p.tamu.nama, kategori: p.tamu.kategori, kuota: p.tamu.kuota, nomorMeja: p.tamu.nomorMeja, qrUrl: p.tamu.qrUrl }
      : null,
    sesi,
    kisah: a.kisah ?? [],
    ucapan: p.ucapan,
    mapsUrl: a.mapsUrl,
    liveUrl: a.liveUrl,
    videoUrl: a.videoUrl,
    dresscode: a.dresscode,
    protokol: a.protokol,
    parkir: a.parkir,
    rekening: a.rekening,
    kadoAlamat: a.kadoAlamat,
    qrisUrl: a.qrisPath ? p.tautan.foto('qris') : null,
    quotePenutup: a.quotePenutup,
    musikLabel: a.musikLabel,
    musik: p.tautan.musik,
    fotoM1: a.fotoMempelai1 ? p.tautan.foto('m1') : null,
    fotoM2: a.fotoMempelai2 ? p.tautan.foto('m2') : null,
    galeri: (a.galeri ?? []).map((_, i) => ({ src: p.tautan.foto('galeri', i), ket: (a.galeriKeterangan ?? [])[i] ?? '' })),
    aksiRsvp: p.aksiRsvp,
    aksiUcapan: p.aksiUcapan,
    bisaRsvp: p.bisaRsvp,
    batasRsvpTeks: p.batasRsvpTeks,
    statusRsvp: p.statusRsvp,
    statusUcapan: p.statusUcapan,
    slug: p.tautan.slug,
    pratinjau: Boolean(p.pratinjau),
  };

  /* Undangan umum (tanpa tamu) tetap boleh melihat seluruh halaman; form sudah dikunci
     oleh data (aksiRsvp null) dan diberi penjelasan. */
  return <Konser data={data} />;
}

export const entriTiketKonser: EntriTemplate = {
  kode: 'tiket-konser',
  nama: 'Tiket Konser',
  Komponen: TemplateTiketKonser,
};
daftarkanTemplate(entriTiketKonser);
