import type { UndanganProps } from '../../../../../lib/undangan-props.ts';

/* Adapter `UndanganProps` → props komponen klien Boarding Pass.

   Kerangka adalah client component, jadi semua nilai harus bisa diserialisasi: URL foto
   disusun di sini menjadi teks, bukan fungsi. Adapter ini murni (tanpa React/DB) supaya
   bisa diuji langsung.

   `token` mengisi input tersembunyi form RSVP. Rute publik memakai kunci tamu;
   pratinjau memakai '' + pratinjau: true. */

export type PetaFoto = {
  sampul: string | null;
  mempelai1: string | null;
  mempelai2: string | null;
  qris: string | null;
  galeri: string[];
};

export type PropsBoarding = {
  token: string;
  guest: { nama: string; kategori: string; kuota: number; nomorMeja: string; qrToken: string | null };
  acara: UndanganProps['acara'];
  sesi: { id: string; nama: string; mulai: string; zona: string; lokasi: string }[];
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  statusRsvp?: string;
  kadaluarsa: boolean;
  /** true bila tamu sudah menyatakan hadir pada salah satu sesi. */
  hadir: boolean;
  waktu: Record<string, string>;
  batasTeks: string | null;
  musikUrl: string | null;
  musikLabel: string;
  slug: string | null;
  ucapan: UndanganProps['ucapan'];
  aksiUcapan: UndanganProps['aksiUcapan'];
  statusUcapan?: string;
  urlQr: string | null;
  foto: PetaFoto;
  pratinjau?: boolean;
};

export type OpsiAdapter = { token?: string; pratinjau?: boolean };

export function kePropsBoarding(p: UndanganProps, opsi: OpsiAdapter = {}): PropsBoarding {
  const rsvp: PropsBoarding['rsvp'] = {};
  const waktu: Record<string, string> = {};
  for (const s of p.sesi) {
    waktu[s.id] = s.waktuTeks;
    if (s.jawaban) rsvp[s.id] = { status: s.jawaban.status, jumlah: s.jawaban.jumlah };
  }

  const { acara, tautan } = p;
  return {
    token: opsi.token ?? '',
    guest: {
      nama: p.tamu?.nama ?? '',
      kategori: p.tamu?.kategori ?? '',
      kuota: p.tamu?.kuota ?? 1,
      nomorMeja: (p.tamu?.nomorMeja ?? '').trim(),
      /* Komponen hanya butuh penanda "ada QR"; gambarnya lewat urlQr. */
      qrToken: p.tamu?.qrUrl ? 'ada' : null,
    },
    acara,
    sesi: p.sesi.map((s) => ({ id: s.id, nama: s.nama, mulai: s.mulai, zona: s.zona, lokasi: s.lokasi })),
    rsvp,
    statusRsvp: p.statusRsvp ?? undefined,
    kadaluarsa: !p.bisaRsvp,
    hadir: Object.values(rsvp).some((r) => r.status === 'hadir'),
    waktu,
    batasTeks: p.batasRsvpTeks,
    musikUrl: tautan.musik,
    musikLabel: acara.musikLabel,
    slug: tautan.slug,
    ucapan: p.ucapan,
    aksiUcapan: p.aksiUcapan,
    statusUcapan: p.statusUcapan ?? undefined,
    urlQr: tautan.qr,
    foto: {
      sampul: acara.fotoSampul ? tautan.foto('sampul') : null,
      mempelai1: acara.fotoMempelai1 ? tautan.foto('m1') : null,
      mempelai2: acara.fotoMempelai2 ? tautan.foto('m2') : null,
      qris: acara.qrisPath ? tautan.foto('qris') : null,
      galeri: acara.galeri.map((_, i) => tautan.foto('galeri', i)),
    },
    pratinjau: opsi.pratinjau ?? p.pratinjau,
  };
}
