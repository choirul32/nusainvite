import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { adaAmplop, sesiTerdekat } from '../layar.ts';
import { jamTitik, labelZona, tahunSesi, tanggalPanjang } from '../tiket-konser/format.ts';
import { akunIg, tanggalSpasi } from '../surat-cinta/format.ts';
import type { DataHalaman, DataKado, DataOrang, DataRsvp, DataSesi, DataUcapan } from './tipe.ts';

/* Memetakan data dasbor (UndanganProps) ke data polos tiap bagian template Pop-up Jawa.
   props.tautan.foto adalah fungsi, jadi dipanggil di sini supaya komponen klien hanya menerima URL.
   Bagian yang datanya kosong menghasilkan null / daftar kosong dan tidak dirender. */

const PENUTUP_CADANGAN = 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.';

const awal = (nama: string) => nama.trim().charAt(0).toUpperCase() || '·';

export function susun(p: UndanganProps): DataHalaman {
  const a = p.acara;
  const nama1 = a.nama1 || 'Mempelai';
  const nama2 = a.nama2 || 'Mempelai';
  const pasangan = `${nama1} & ${nama2}`;
  const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
  const utama = depan ?? p.sesi[0];
  const tagline = a.tagline.trim() || 'The Wedding of';
  const jamSesi = (s: UndanganProps['sesi'][number]) => `${jamTitik(s)} ${labelZona(s.zona)}`.trim();

  const orang = ([
    { profil: a.mempelai1, cadangan: nama1, ada: a.fotoMempelai1, slot: 'm1' },
    { profil: a.mempelai2, cadangan: nama2, ada: a.fotoMempelai2, slot: 'm2' },
  ] as const).map((o): DataOrang => {
    const nama = o.profil.nama || o.cadangan;
    return {
      nama, ortu: o.profil.ortu, ig: akunIg(o.profil.ig),
      foto: o.ada ? p.tautan.foto(o.slot) : null,
      inisial: awal(nama),
    };
  }) as [DataOrang, DataOrang];

  const sesi: DataSesi[] = p.sesi.map((s) => ({
    id: s.id, nama: s.nama, tanggal: tanggalPanjang(s), jam: jamSesi(s), lokasi: s.lokasi, mulaiIso: s.mulai,
    judulKalender: `${s.nama} ${pasangan}`, deskripsiKalender: `Undangan ${pasangan}`,
  }));

  const ket = a.galeriKeterangan ?? [];
  const galeri = (a.galeri ?? []).map((_, i) => ({
    src: p.tautan.foto('galeri', i),
    ket: ket[i] ?? '',
    alt: ket[i] || `Foto galeri ${i + 1}`,
  }));

  const tokenUcapan = p.tamu && p.aksiUcapan ? p.aksiUcapan.kunci : null;
  const ucapan: DataUcapan | null = p.ucapan.length > 0 || tokenUcapan || p.pratinjau
    ? { daftar: p.ucapan, namaTamu: p.tamu?.nama ?? null, tokenUcapan, slug: p.tautan.slug, pratinjau: Boolean(p.pratinjau) }
    : null;

  const tahun = tahunSesi(utama);
  const rsvp: DataRsvp | null = p.sesi.length > 0
    ? {
        sesi: p.sesi.map((s) => ({ id: s.id, nama: s.nama, jam: jamSesi(s), jawaban: s.jawaban })),
        namaTamu: p.tamu?.nama ?? null,
        kuota: Math.max(1, p.tamu?.kuota ?? 1),
        tokenRsvp: p.aksiRsvp?.kunci ?? null,
        bisaRsvp: p.bisaRsvp && Boolean(p.aksiRsvp),
        pratinjau: Boolean(p.pratinjau),
        statusRsvp: p.statusRsvp,
        batasTeks: p.batasRsvpTeks,
        qrUrl: p.tamu?.qrUrl ?? null,
        kode: `${awal(nama1)}${awal(nama2)}${tahun ? `-${tahun}` : ''}`,
        pasangan,
      }
    : null;

  const rekening = a.rekening?.nomor ? a.rekening : null;
  const qris = a.qrisPath ? p.tautan.foto('qris') : null;
  const kado: DataKado | null = adaAmplop(a) && (rekening || qris || a.kadoAlamat.trim())
    ? { rekening, qris, alamat: a.kadoAlamat.trim(), inisial: `${awal(nama1)} & ${awal(nama2)}` }
    : null;

  return {
    sampul: {
      tamu: p.tamu?.nama || 'Tamu Undangan', tagline, nama1, nama2,
      tanggal: tanggalSpasi(utama), inisial: `${awal(nama1)}·${awal(nama2)}`,
    },
    judul: {
      tagline, nama1, nama2,
      tanggal: utama ? tanggalPanjang(utama).toUpperCase().replace(', ', ' · ') : '',
    },
    kutipan: a.quoteTeks.trim() ? { teks: a.quoteTeks.trim(), sumber: a.quoteSumber.trim() } : null,
    mempelai: orang,
    acara: sesi.length > 0
      ? {
          sesi, sekarangIso: p.sekarangIso, mapsUrl: a.mapsUrl.trim(), liveUrl: a.liveUrl.trim(),
          catatan: [a.protokol, a.parkir].map((x) => x.trim()).filter(Boolean),
          dresscode: a.dresscode.trim(),
        }
      : null,
    kisah: a.kisah ?? [],
    galeri, ucapan, rsvp, kado,
    penutup: { kalimat: a.quotePenutup.trim() || PENUTUP_CADANGAN, turut: a.turut ?? [], pasangan },
  };
}
