import type { UndanganProps } from '../../../../lib/undangan-props.ts';

/* Adapter `UndanganProps` → props yang dipahami TemaBiru lama.

   TemaBiru ditulis sebelum kontrak props ada, dan isinya ~1200 baris. Menulis ulang
   berisiko kehilangan detail tanpa manfaat; jadi kita menjembatani bentuk datanya.
   Adapter ini murni (tanpa React/DB) sehingga bisa diuji, dan satu-satunya tempat yang
   tahu perbedaan kedua bentuk props.

   `token` hanya dipakai TemaBiru untuk menyusun URL (/u/<token>/qr, /u/<token>/foto) dan
   mengisi input tersembunyi form RSVP. Pemanggil yang menentukan nilainya: rute publik
   memakai token tamu, pratinjau tanpa token memakai '' + pratinjau: true. */

export type PropsTemaBiru = {
  token: string;
  guest: { nama: string; kategori: string; kuota: number; qrToken: string | null };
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
  urlFoto?: (slot: string, n?: number) => string;
  urlQr?: string | null;
  /** Basis URL foto tanpa akhiran /foto/<slot> (mis. /{slug}/to/{token} atau /p/{token}). */
  dasarFoto?: string;
  pratinjau?: boolean;
  pratinjauToken?: string;
};

export type OpsiAdapter = {
  /** Token tamu: dipakai TemaBiru untuk menyusun URL aset (/u/<token>/qr, /u/<token>/foto). */
  token?: string;
  pratinjau?: boolean;
  pratinjauToken?: string;
};

export function kePropsTemaBiru(p: UndanganProps, opsi: OpsiAdapter = {}): PropsTemaBiru {
  const rsvp: PropsTemaBiru['rsvp'] = {};
  const waktu: Record<string, string> = {};
  for (const s of p.sesi) {
    waktu[s.id] = s.waktuTeks;
    if (s.jawaban) rsvp[s.id] = { status: s.jawaban.status, jumlah: s.jawaban.jumlah };
  }

  const hadir = Object.values(rsvp).some((r) => r.status === 'hadir');

  /* Basis URL aset diambil dari tautan.foto yang sudah disusun pemanggil, jadi rute
     /{slug}/to/{token}/foto/... dan /p/{token}/foto/... sama-sama benar. Sebelumnya
     TemaBiru menyusun sendiri `/u/<token>/foto/...` yang sudah tidak ada rutenya. */
  const contohFoto = p.tautan.foto('sampul');
  const potong = contohFoto.lastIndexOf('/foto/');
  const dasarFoto = potong > 0 ? contohFoto.slice(0, potong) : undefined;

  return {
    token: opsi.token ?? '',
    guest: {
      nama: p.tamu?.nama ?? '',
      kategori: p.tamu?.kategori ?? '',
      kuota: p.tamu?.kuota ?? 1,
      /* TemaBiru hanya butuh penanda "ada QR"; URL-nya disusun sendiri dari token. */
      qrToken: p.tamu?.qrUrl ? 'ada' : null,
    },
    acara: p.acara,
    sesi: p.sesi.map((s) => ({ id: s.id, nama: s.nama, mulai: s.mulai, zona: s.zona, lokasi: s.lokasi })),
    rsvp,
    statusRsvp: p.statusRsvp ?? undefined,
    kadaluarsa: !p.bisaRsvp,
    hadir,
    waktu,
    batasTeks: p.batasRsvpTeks,
    musikUrl: p.tautan.musik,
    musikLabel: p.acara.musikLabel,
    slug: p.tautan.slug,
    ucapan: p.ucapan,
    aksiUcapan: p.aksiUcapan,
    statusUcapan: p.statusUcapan ?? undefined,
    /* urlFoto berupa fungsi tidak bisa menyeberang ke client component, jadi yang dikirim
       adalah string `dasarFoto` (dan URL QR yang sudah jadi). TemaBiru menyusun URL foto
       dari basis itu. */
    urlQr: p.tautan.qr,
    dasarFoto,
    pratinjau: opsi.pratinjau ?? p.pratinjau,
    pratinjauToken: opsi.pratinjauToken,
  };
}
