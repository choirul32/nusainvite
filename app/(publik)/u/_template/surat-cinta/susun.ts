import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { adaAmplop, sesiTerdekat } from '../layar.ts';
import { jamTitik, labelZona, pecahDresscode, tanggalPanjang } from '../tiket-konser/format.ts';
import { akunIg, inisialPasangan, isiCap, tanggalSpasi, tanggalTitikPenuh } from './format.ts';
import type { Potret } from './stiker';
import type { DataSampul } from './sampul';
import type { DataKop } from './kop';
import type { DataKutipan } from './kutipan';
import type { DataHitung } from './hitung';
import type { DataOrang } from './mempelai';
import type { DataSesi } from './kartu-pos';
import type { DataWaktu } from './waktu';
import type { DataDresscode } from './dresscode';
import type { DataKisah } from './kisah';
import type { DataGaleri } from './galeri';
import type { DataRsvp } from './rsvp';
import type { DataAmplop } from './amplop';
import type { DataUcapan } from './ucapan';
import type { DataPenutup } from './penutup';

/* Memetakan data dasbor (UndanganProps) ke data polos untuk tiap bagian template Surat Cinta.
   Data polos = bisa dikirim ke komponen klien (props.tautan.foto adalah fungsi, jadi dipanggil di sini).
   Bagian yang datanya kosong menghasilkan null / daftar kosong supaya tidak dirender. */

const KUTIPAN_CADANGAN = {
  teks: 'Mencintai bukan berarti saling memandang, melainkan bersama-sama memandang ke arah yang sama.',
  sumber: 'Antoine de Saint-Exupéry',
};
const PENUTUP_CADANGAN = 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.';
const LABEL_SESI = ['Sesi Pertama', 'Sesi Kedua', 'Sesi Ketiga', 'Sesi Keempat'];
const WARNA_PERANGKO = ['var(--burgundy)', 'var(--sage)', 'var(--emas)'];
const WARNA_KAIN = ['#ebe0c8', '#a88a4e', '#6e1424'];

export type DataHalaman = {
  simbol: { inisial: string; capMelingkar: string; capHari: string; capTahun: string };
  sampul: DataSampul;
  kop: DataKop;
  kutipan: DataKutipan;
  hitung: DataHitung | null;
  mempelai: [DataOrang, DataOrang];
  waktu: DataWaktu | null;
  dresscode: DataDresscode | null;
  kisah: DataKisah[];
  galeri: DataGaleri | null;
  rsvp: DataRsvp | null;
  amplop: DataAmplop | null;
  ucapan: DataUcapan | null;
  penutup: DataPenutup;
  judulBagikan: string;
};

function lencanaTamu(p: UndanganProps): string | null {
  const meja = p.tamu?.nomorMeja?.trim();
  const kat = p.tamu?.kategori?.trim();
  const bagian = [meja ? (/^meja\b/i.test(meja) ? meja : `Meja ${meja}`) : '', kat ?? ''].filter(Boolean);
  return bagian.length ? bagian.join(' · ') : null;
}

export function susun(p: UndanganProps): DataHalaman {
  const a = p.acara;
  const nama1 = a.nama1 || 'Mempelai';
  const nama2 = a.nama2 || 'Mempelai';
  const pasangan = `${nama1} & ${nama2}`;
  const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
  const utama = depan ?? p.sesi[0];
  const inisial = inisialPasangan(nama1, nama2);
  const cap = isiCap(utama);
  const tahun = cap.tahun;
  const tamu = p.tamu?.nama || 'Tamu Undangan';
  const potret: [Potret, Potret] = [
    { nama: nama1, foto: a.fotoMempelai1 ? p.tautan.foto('m1') : null },
    { nama: nama2, foto: a.fotoMempelai2 ? p.tautan.foto('m2') : null },
  ];

  const jamSesi = (s: UndanganProps['sesi'][number]) => `${jamTitik(s)} ${labelZona(s.zona)}`.trim();

  const kutipan: DataKutipan = a.quoteTeks.trim()
    ? { teks: a.quoteTeks.trim(), sumber: a.quoteSumber.trim() }
    : KUTIPAN_CADANGAN;

  const hitung: DataHitung | null = depan
    ? {
        targetIso: depan.mulai,
        sekarangIso: p.sekarangIso,
        ket: `${depan.nama} · ${tanggalPanjang(depan)} · ${jamSesi(depan)}`,
        nama: depan.nama.toLowerCase(),
      }
    : null;

  const orang = ([
    { profil: a.mempelai1, fallback: nama1, potret: potret[0], miring: '-3deg' },
    { profil: a.mempelai2, fallback: nama2, potret: potret[1], miring: '2.5deg' },
  ] as const).map((o): DataOrang => {
    const nama = o.profil.nama || o.fallback;
    const ig = akunIg(o.profil.ig);
    return {
      label: 'Mempelai', nama, ortu: o.profil.ortu, ig,
      polaroid: {
        /* Nama panggilan: nama lengkap bergelar terlalu panjang untuk tulisan tangan di bingkai. */
        nama: o.fallback, foto: o.potret.foto, miring: o.miring,
        catatan: o.profil.ortu || 'Dengan doa restu, kami melangkah bersama.',
        ig: ig ? `@${ig}` : '',
      },
    };
  }) as [DataOrang, DataOrang];

  const sesi: DataSesi[] = p.sesi.map((s, i) => ({
    id: s.id,
    label: LABEL_SESI[i] ?? `Sesi ${i + 1}`,
    nama: s.nama,
    tanggal: tanggalPanjang(s),
    jam: jamSesi(s),
    lokasi: s.lokasi,
    mulaiIso: s.mulai,
    stempel: (s.nama.trim().split(/\s+/)[0] || 'ACARA').toUpperCase().slice(0, 8),
    ikon: i % 2 === 0 ? 'cincin' : 'pendopo',
    warna: WARNA_PERANGKO[i % WARNA_PERANGKO.length],
    judulKalender: `${s.nama} ${pasangan}`,
    deskripsiKalender: `Undangan ${pasangan}`,
  }));
  const waktu: DataWaktu | null = sesi.length > 0
    ? {
        sesi, mapsUrl: a.mapsUrl, liveUrl: a.liveUrl,
        teksSiaran: `Ikuti prosesi secara daring melalui siaran langsung${utama ? ` pukul ${jamSesi(utama)}` : ''}. Titik.`,
      }
    : null;

  const catatan = [a.protokol, a.parkir].map((x) => x.trim()).filter(Boolean);
  const dresscode: DataDresscode | null = a.dresscode.trim() || catatan.length > 0
    ? {
        teks: a.dresscode.trim(),
        kain: pecahDresscode(a.dresscode).map((label, i) => ({
          label,
          warna: WARNA_KAIN[i % WARNA_KAIN.length],
          padanan: `Kenakan ${label} sebagai warna utama, atau ambil sebagai aksen: selendang, bros, atau dasi.`,
        })),
        catatan,
      }
    : null;

  const ket = a.galeriKeterangan ?? [];
  const foto = (a.galeri ?? []).map((_, i) => ({
    src: p.tautan.foto('galeri', i),
    ket: ket[i] ?? '',
    alt: ket[i] || `Foto galeri ${i + 1}`,
  }));
  const film = a.videoUrl.trim()
    ? { url: a.videoUrl.trim(), poster: a.fotoSampul ? p.tautan.foto('sampul') : foto[0]?.src ?? null }
    : null;
  const galeri: DataGaleri | null = foto.length > 0 || film ? { foto, film } : null;

  const bisaForm = p.bisaRsvp && Boolean(p.aksiRsvp);
  const rsvp: DataRsvp | null = p.sesi.length > 0
    ? {
        sesi: p.sesi.map((s) => ({ id: s.id, nama: s.nama, jam: jamSesi(s), jawaban: s.jawaban })),
        namaTamu: p.tamu?.nama ?? null,
        kuota: Math.max(1, p.tamu?.kuota ?? 1),
        tokenRsvp: p.aksiRsvp?.kunci ?? null,
        bisaRsvp: bisaForm,
        pratinjau: Boolean(p.pratinjau),
        statusRsvp: p.statusRsvp,
        batasTeks: p.batasRsvpTeks,
        qrUrl: p.tamu?.qrUrl ?? null,
        kode: tahun ? `${inisial.replace('&', '')}-${tahun}` : inisial.replace('&', ''),
      }
    : null;

  const rekening = a.rekening?.nomor ? a.rekening : null;
  const qris = a.qrisPath ? p.tautan.foto('qris') : null;
  const amplop: DataAmplop | null = adaAmplop(a) && (rekening || qris || a.kadoAlamat.trim())
    ? { rekening, qris, namaPasangan: pasangan, alamat: a.kadoAlamat.trim() }
    : null;

  const tokenUcapan = p.tamu && p.aksiUcapan ? p.aksiUcapan.kunci : null;
  const ucapan: DataUcapan | null = p.ucapan.length > 0 || tokenUcapan || p.pratinjau
    ? {
        daftar: p.ucapan, namaTamu: p.tamu?.nama ?? null, tokenUcapan, slug: p.tautan.slug,
        pratinjau: Boolean(p.pratinjau), statusUcapan: p.statusUcapan,
      }
    : null;

  return {
    simbol: {
      inisial,
      capMelingkar: `SURAT CINTA • ${tanggalTitikPenuh(utama) || 'NUSAINVITE'} • `,
      capHari: cap.hari,
      capTahun: cap.tahun,
    },
    sampul: { nama1, nama2, potret, tamu, lencana: p.tamu ? lencanaTamu(p) : null, tanggal: tanggalSpasi(utama) },
    kop: { tanggal: utama ? tanggalPanjang(utama) : '', nama1, nama2, potret, tamu },
    kutipan, hitung, mempelai: orang, waktu, dresscode,
    kisah: a.kisah ?? [],
    galeri, rsvp, amplop, ucapan,
    penutup: {
      kalimat: a.quotePenutup.trim() || PENUTUP_CADANGAN,
      pasangan,
      turut: a.turut ?? [],
      kaki: `Surat Cinta Digital · ${pasangan}${tahun ? ` ${tahun}` : ''}`,
      judulBagikan: `Undangan Pernikahan ${pasangan}`,
      ttd: { tamu: p.tamu?.nama ?? '', pasangan, tanggal: tanggalSpasi(utama), inisial, tahun },
    },
    judulBagikan: `Undangan Pernikahan ${pasangan}`,
  };
}
