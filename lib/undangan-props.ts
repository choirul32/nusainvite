import type { Acara, Sesi } from './undangan.ts';
import { formatWaktu } from './waktu.ts';

/* Kontrak data untuk semua template undangan.

   Template adalah komponen kode terpisah (keputusan produk #18: tidak ada `designConfig`).
   Satu-satunya cara template berbeda adalah kode dan tata letaknya; data yang mereka terima
   selalu berbentuk `UndanganProps` ini. Karena itu:
   - semua nilai yang perlu diformat (waktu, tanggal) sudah diformat di sini, supaya template
     tidak perlu tahu zona waktu atau aturan bahasa;
   - template tidak pernah menyentuh database, token, atau storage;
   - `tamu` null berarti kunjungan tanpa token (undangan umum / pratinjau). */

export type TamuProps = {
  nama: string;
  kategori: string;
  kuota: number;
  nomorMeja: string;
  /** URL gambar QR; null bila tamu belum RSVP hadir (QR hanya berguna saat check-in). */
  qrUrl: string | null;
};

export type UcapanProps = {
  id: string;
  nama: string;
  pesan: string;
  /** Sudah diformat, mis. "7 Des 2026, 09.12". */
  waktu: string;
  /** "jenis:x:y" (lib/stiker.ts); null bila ucapan dikirim tanpa stiker. */
  stiker?: string | null;
  /** Goresan tamu sebagai teks (lib/lukisan.ts); null bila tidak melukis. */
  lukisan?: string | null;
};

export type SesiProps = Sesi & {
  /** "Sab, 20 Feb 2027, 09.00" — sudah diformat dalam zona sesi. */
  waktuTeks: string;
  /** RSVP tamu untuk sesi ini; null bila belum menjawab atau tidak ada tamu. */
  jawaban: { status: 'hadir' | 'tidak'; jumlah: number } | null;
};

export type TautanProps = {
  /** Slug publik undangan, untuk tautan relatif dan meta. */
  slug: string | null;
  musik: string | null;
  qr: string | null;
  foto: (slot: string, n?: number) => string;
};

/* Formulir yang boleh dikirim template. `kunci` adalah token tamu — nilainya sudah ada
   di URL, jadi menaruhnya di input tersembunyi tidak menambah kebocoran; tanpa itu server
   tidak bisa tahu tamu mana yang mengirim. */
export type AksiFormProps = { aksi: string; kunci: string } | null;

export type UndanganProps = {
  acara: Acara;
  sesi: SesiProps[];
  tamu: TamuProps | null;
  ucapan: UcapanProps[];
  tautan: TautanProps;
  /** null bila tidak ada tamu (kunjungan umum / pratinjau) — template wajib menyembunyikan form. */
  aksiRsvp: AksiFormProps;
  aksiUcapan: AksiFormProps;
  /** true bila tamu masih boleh mengirim/mengubah RSVP. */
  bisaRsvp: boolean;
  /** Batas RSVP dalam teks siap tampil; null bila tidak dibatasi. */
  batasRsvpTeks: string | null;
  /** Pesan status dari query (?rsvp=ok / pesan galat), sudah di-decode. */
  statusRsvp: string | null;
  /** Sama untuk form ucapan (?ucapan=ok atau pesan galat). */
  statusUcapan: string | null;
  /* Waktu acuan saat props disusun, sebagai data — BUKAN hasil Date.now() di dalam komponen.
     Template memakai ini untuk memutuskan "hitung mundur masih relevan?" tanpa memanggil
     fungsi impure saat render (server dan klien akan menghasilkan nilai berbeda dan memicu
     hydration mismatch). */
  sekarangIso: string;
  /** true di halaman pratinjau klien: template boleh tampil penuh, tetapi form tidak aktif. */
  pratinjau?: boolean;
};

type SumberSusun = {
  projectId: string | number;
  slug?: string | null;
  acara: Acara;
  sesi: Sesi[];
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  guest: { nama: string; kategori: string; kuota: number; qrToken: string | null; nomorMeja: string } | null;
  ucapan?: { id: string; nama: string; pesan: string; dibuatPada: string; stiker?: string | null; lukisan?: string | null }[];
};

function waktuSingkat(iso: string): string {
  try {
    const d = new Date(String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00'));
    if (Number.isNaN(d.getTime())) return iso;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
    }).format(d);
  } catch {
    return iso;
  }
}

/* Murni (tanpa DB/jaringan) supaya bisa diuji langsung dan dipakai halaman tamu maupun pratinjau.
   `tautan.foto` diisi pemanggil karena bentuk URL berbeda antara /u/<token>/foto dan /{slug}/to/<token>/foto.
   `kunci` (token tamu) hanya diisi bila tamu ada; tanpa tamu tidak ada form yang bisa dikirim. */
export function susunProps(
  s: SumberSusun,
  tautan: TautanProps,
  sekarang: Date = new Date(),
  kunci: string | null = null,
): UndanganProps {
  const lewatBatas = s.acara.batasRsvp ? new Date(s.acara.batasRsvp) < sekarang : false;

  const sesi: SesiProps[] = s.sesi.map((x) => {
    const r = s.rsvp[x.id];
    return {
      ...x,
      waktuTeks: formatWaktu(x.mulai, x.zona),
      jawaban: r ? { status: r.status, jumlah: r.jumlah } : null,
    };
  });

  /* Form hanya dibuat bila ADA TAMU dan ada kunci. Token tanpa data tamu adalah keadaan
     tidak konsisten (tidak ada penerima ucapan), jadi tidak boleh menghasilkan form. */
  const form = kunci && s.guest ? kunci : null;
  const aksiRsvp = form ? { aksi: '/api/rsvp', kunci: form } : null;
  const aksiUcapan = form ? { aksi: '/api/ucapan', kunci: form } : null;

  return {
    acara: s.acara,
    sesi,
    tamu: s.guest
      ? {
          nama: s.guest.nama,
          kategori: s.guest.kategori,
          kuota: s.guest.kuota,
          nomorMeja: s.guest.nomorMeja || '',
          qrUrl: s.guest.qrToken ? tautan.qr : null,
        }
      : null,
    ucapan: (s.ucapan ?? []).map((u) => ({
      id: u.id,
      nama: u.nama,
      pesan: u.pesan,
      waktu: waktuSingkat(u.dibuatPada),
      stiker: u.stiker ?? null,
      lukisan: u.lukisan ?? null,
    })),
    tautan,
    aksiRsvp,
    aksiUcapan,
    bisaRsvp: Boolean(kunci) && !lewatBatas && s.sesi.length > 0,
    batasRsvpTeks: s.acara.batasRsvp ? formatWaktu(s.acara.batasRsvp, 'Asia/Jakarta') : null,
    statusRsvp: null,
    statusUcapan: null,
    sekarangIso: sekarang.toISOString(),
  };
}

/* Tautan aset untuk halaman pratinjau klien (/p/<token>). Rute tamu /u sudah tidak
   ada; aset tamu selalu lewat /<slug>/to/<token>/... yang disusun tautanTamu(). */
export function tautanPratinjau(token: string, musik: string | null): TautanProps {
  return {
    slug: null,
    musik,
    qr: null,
    foto: (slot, n) => `/p/${token}/foto/${n == null ? slot : n}`,
  };
}
