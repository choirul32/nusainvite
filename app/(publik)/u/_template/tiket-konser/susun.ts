import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { adaAmplop, sesiTerdekat } from '../layar';
import {
  LABEL_BABAK, awalCek, jamKolon, jamTitik, kodeStub, labelZona, pecahDresscode,
  tahunSesi, tanggalPanjang, tanggalPendek, tanggalTitik,
} from './format';
import type { DataSampul } from './sampul';
import type { DataTiket } from './tiket';
import type { DataOrang } from './headliner';
import type { Trek } from './setlist';
import type { Babak, FotoGaleri } from './kisah';
import type { DataMerch } from './merch';
import type { DataRsvp } from './rsvp';
import type { ItemDock } from './dock';
import type { StatusCek } from './konteks';

/* Memetakan data dasbor (UndanganProps) ke data polos untuk tiap bagian template.
   Data polos = bisa dikirim ke komponen klien (props.tautan.foto adalah fungsi, jadi tidak boleh ikut). */

const KUTIPAN_TETAP = 'Dua nada yang berbeda akhirnya berpadu dalam satu simfoni. Kami mengundang Anda hadir menjadi saksi konser cinta terindah kami.';

export type DataHalaman = {
  sampul: DataSampul;
  tiket: DataTiket;
  orang: DataOrang[];
  trek: Trek[];
  catatan: string[];
  babak: Babak[];
  galeri: FotoGaleri[];
  merch: DataMerch | null;
  rsvp: DataRsvp | null;
  dock: ItemDock[];
  cekAwal: StatusCek;
  namaPasangan: string;
};

export function susun(p: UndanganProps): DataHalaman {
  const a = p.acara;
  const nama1 = a.nama1 || 'Mempelai';
  const nama2 = a.nama2 || 'Mempelai';
  const namaPasangan = `${nama1} & ${nama2}`;
  const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
  const utama = depan ?? p.sesi[0];
  const tahun = tahunSesi(utama);
  const tamu = p.tamu?.nama ?? '';
  const kat = (p.tamu?.kategori || '').trim().toUpperCase();
  const kursi = (p.tamu?.nomorMeja || '').trim().toUpperCase() || 'FREE';
  const gate = utama ? `${jamKolon(utama)} ${labelZona(utama.zona)}` : '—';
  const foto = a.fotoSampul ? p.tautan.foto('sampul') : null;

  const orang: DataOrang[] = [
    { profil: a.mempelai1, slot: 'm1', ada: a.fotoMempelai1, cadangan: nama1, peran: 'Lead Vocal • Mempelai', badge: 'HEADLINER 01' },
    { profil: a.mempelai2, slot: 'm2', ada: a.fotoMempelai2, cadangan: nama2, peran: 'Music Director • Mempelai', badge: 'HEADLINER 02' },
  ].map((o) => ({
    nama: o.profil.nama || o.cadangan,
    peran: o.peran,
    ortu: o.profil.ortu,
    ig: o.profil.ig,
    foto: o.ada ? p.tautan.foto(o.slot) : null,
    badge: o.badge,
  }));

  const trek: Trek[] = p.sesi.map((s) => ({
    id: s.id,
    nama: s.nama,
    tanggal: tanggalPanjang(s),
    jam: `${jamTitik(s)} ${labelZona(s.zona)}`.trim(),
    lokasi: s.lokasi,
    mulaiIso: s.mulai,
    mulaiTeks: jamTitik(s),
  }));

  const kisah = a.kisah ?? [];
  const babak: Babak[] = kisah.map((k, i) => ({
    tahun: k.tahun,
    label: i === kisah.length - 1 ? 'Grand Finale' : LABEL_BABAK[i] ?? 'Next Verse',
    judul: k.judul,
    teks: k.teks,
  }));
  const ket = a.galeriKeterangan ?? [];
  const galeri: FotoGaleri[] = (a.galeri ?? []).map((_, i) => ({ src: p.tautan.foto('galeri', i), cap: ket[i] || `Foto ${i + 1}` }));

  const warna = pecahDresscode(a.dresscode);
  const merch: DataMerch | null = adaAmplop(a) || warna.length > 0
    ? {
        dresscode: a.dresscode,
        warna,
        rekening: a.rekening?.nomor ? a.rekening : null,
        qris: a.qrisPath ? p.tautan.foto('qris') : null,
        alamatKado: a.kadoAlamat,
      }
    : null;

  const adaRsvp = p.sesi.length > 0 || p.ucapan.length > 0 || Boolean(p.tamu && p.aksiUcapan);
  const rsvp: DataRsvp | null = adaRsvp
    ? {
        sesi: p.sesi.map((s) => ({ id: s.id, nama: s.nama, jawaban: s.jawaban })),
        namaTamu: p.tamu?.nama ?? null,
        kuota: Math.max(1, p.tamu?.kuota ?? 1),
        tokenRsvp: p.aksiRsvp?.kunci ?? null,
        tokenUcapan: p.tamu && p.aksiUcapan ? p.aksiUcapan.kunci : null,
        slug: p.tautan.slug,
        bisaRsvp: p.bisaRsvp && Boolean(p.aksiRsvp),
        pratinjau: Boolean(p.pratinjau),
        statusRsvp: p.statusRsvp,
        statusUcapan: p.statusUcapan,
        batasTeks: p.batasRsvpTeks,
        nama1,
        nama2,
        ucapan: p.ucapan,
        kodeStub: kodeStub(nama1, nama2, utama),
        qrUrl: p.tamu?.qrUrl ?? null,
        penutup: a.quotePenutup,
      }
    : null;

  const dock: ItemDock[] = [{ id: 'tk-sec-tiket', label: 'Tiket' }, { id: 'tk-sec-mempelai', label: 'Mempelai' }];
  if (trek.length > 0) dock.push({ id: 'tk-sec-jadwal', label: 'Jadwal' });
  if (babak.length > 0 || galeri.length > 0) dock.push({ id: 'tk-sec-kisah', label: 'Kisah' });
  if (rsvp) dock.push({ id: 'tk-sec-rsvp', label: 'RSVP' });

  const status = awalCek(p.sesi);
  return {
    sampul: {
      nama1, nama2, foto,
      tamu: tamu || 'Tamu Undangan',
      tanggal: tanggalTitik(utama),
      jam: jamKolon(utama),
      kursi,
      tur: tahun ? `THE SYMPHONY OF LOVE · TOUR ${tahun}` : 'THE SYMPHONY OF LOVE',
      kategori: `${kat || 'VIP'} · ${nama1.charAt(0).toUpperCase()}&${nama2.charAt(0).toUpperCase()}`,
    },
    tiket: {
      nama1, nama2, foto,
      tur: tahun ? `TOUR ${tahun}` : 'WORLD TOUR',
      kutipan: a.quoteTeks ? `${a.quoteTeks}${a.quoteSumber ? ` — ${a.quoteSumber}` : ''}` : KUTIPAN_TETAP,
      tanggal: tanggalPendek(utama),
      gate,
      seksi: kat || 'ROYAL VIP',
      kursi: kursi === 'FREE' ? 'FREE SEATING' : kursi,
      target: depan ? depan.mulai : null,
      sekarangIso: p.sekarangIso,
    },
    orang, trek,
    catatan: [a.protokol, a.parkir].filter(Boolean),
    babak, galeri, merch, rsvp, dock, namaPasangan,
    cekAwal: status && p.tamu ? { nama: tamu || 'Tamu', absen: status === 'tidak' } : null,
  };
}
