import { bacaJson, type Db } from './db.ts';

export type Sesi = { id: string; nama: string; mulai: string; zona: string; lokasi: string };

export type ProfilMempelai = { nama: string; ortu: string; ig: string };
export type Tema = 'boarding' | 'biru';

export type Acara = {
  nama1: string;
  nama2: string;
  batasRsvp: string | null;
  terbit: boolean;
  tema: Tema;
  tagline: string;
  quoteTeks: string;
  quoteSumber: string;
  mempelai1: ProfilMempelai;
  mempelai2: ProfilMempelai;
  dresscode: string;
  mapsUrl: string;
  liveUrl: string;
  /** Teks strip "In-flight" pada boarding pass tema biru. */
  inFlight: string;
  galeri: string[];
  galeriKeterangan: string[];
  kisah: { tahun: string; judul: string; teks: string }[];
  protokol: string;
  parkir: string;
  turut: string[];
  quotePenutup: string;
  videoUrl: string;
  musikLabel: string;
  musikPath: string;
  fotoSampul: string;
  fotoMempelai1: string;
  fotoMempelai2: string;
  /** Foto mempelai tanpa latar (template Sampul Majalah dan Lampung Pepadun); '' bila belum dibuat. */
  potongMempelai1: string;
  potongMempelai2: string;
  rekening: { bank: string; nomor: string; atasNama: string } | null;
  kadoAlamat: string;
  qrisPath: string;
};

export type Undangan = {
  projectId: string;
  /** Slug publik undangan ini; null untuk data lama yang belum punya slug. */
  slug: string | null;
  /** Kode template yang dipilih admin — menentukan komponen mana yang merender. */
  templateKode: string;
  guest: { id: string; nama: string; kategori: string; kuota: number; qrToken: string | null; nomorMeja: string };
  acara: Acara;
  sesi: Sesi[];
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
};

type Baris = {
  project_id: string;
  slug: string | null; template_kode: string;
  guest_id: string; nama: string; kategori: string; kuota: number; qr_token: string | null; nomor_meja: string;
  config: Record<string, unknown> | null;
  published_at: string | null;
};

/* Ubah konfigurasi (jsonb draft/terbit) menjadi data siap tampil. Dipakai undangan tamu dan pratinjau pemilik. */
export function susunAcara(konfig: Record<string, unknown>): Acara {
  return {
    nama1: String(konfig.nama1 || ''),
    nama2: String(konfig.nama2 || ''),
    batasRsvp: konfig.batas_rsvp ? String(konfig.batas_rsvp) : null,
    terbit: true,
    tema: konfig.tema === 'biru' ? 'biru' : 'boarding',
    tagline: String(konfig.tagline || 'The Wedding of'),
    quoteTeks: String(konfig.quote_teks || ''),
    quoteSumber: String(konfig.quote_sumber || ''),
    mempelai1: { nama: String((konfig.mempelai1 as ProfilMempelai)?.nama || konfig.nama1 || ''), ortu: String((konfig.mempelai1 as ProfilMempelai)?.ortu || ''), ig: String((konfig.mempelai1 as ProfilMempelai)?.ig || '') },
    mempelai2: { nama: String((konfig.mempelai2 as ProfilMempelai)?.nama || konfig.nama2 || ''), ortu: String((konfig.mempelai2 as ProfilMempelai)?.ortu || ''), ig: String((konfig.mempelai2 as ProfilMempelai)?.ig || '') },
    dresscode: String(konfig.dresscode || ''),
    mapsUrl: String(konfig.maps_url || ''),
    liveUrl: String(konfig.live_url || ''),
    inFlight: String(konfig.in_flight || ''),
    galeri: Array.isArray(konfig.galeri) ? (konfig.galeri as string[]).filter((x) => typeof x === 'string').slice(0, 6) : [],
    galeriKeterangan: Array.isArray(konfig.galeri_keterangan) ? (konfig.galeri_keterangan as string[]).filter((x) => typeof x === 'string').slice(0, 6) : [],
    kisah: Array.isArray(konfig.kisah)
      ? (konfig.kisah as Record<string, unknown>[])
          .filter((k) => k && typeof k === 'object')
          .slice(0, 4)
          .map((k) => ({ tahun: String(k.tahun || ''), judul: String(k.judul || ''), teks: String(k.teks || '') }))
      : [],
    protokol: String(konfig.protokol || ''),
    parkir: String(konfig.parkir || ''),
    turut: Array.isArray(konfig.turut) ? (konfig.turut as string[]).filter((x) => typeof x === 'string').slice(0, 10) : [],
    quotePenutup: String(konfig.quote_penutup || ''),
    videoUrl: String(konfig.video_url || ''),
    musikLabel: String(konfig.musik_label || ''),
    musikPath: String(konfig.musik_path || ''),
    fotoSampul: String(konfig.foto_sampul || ''),
    fotoMempelai1: String(konfig.foto_mempelai1 || ''),
    fotoMempelai2: String(konfig.foto_mempelai2 || ''),
    potongMempelai1: String(konfig.potong_mempelai1 || ''),
    potongMempelai2: String(konfig.potong_mempelai2 || ''),
    rekening: konfig.rekening && typeof konfig.rekening === 'object' ? {
      bank: String((konfig.rekening as Record<string, unknown>).bank || ''),
      nomor: String((konfig.rekening as Record<string, unknown>).nomor || ''),
      atasNama: String((konfig.rekening as Record<string, unknown>).atasNama || ''),
    } : null,
    kadoAlamat: String(konfig.kado_alamat || ''),
    qrisPath: String(konfig.qris_path || ''),
  };
}

/* Ambil undangan berdasarkan token link pribadi. Hanya versi terbit yang boleh tampil. */
export async function ambilUndangan(db: Db, token: string): Promise<Undangan | null> {
  const [g] = await db.query<Baris>(
    `select g.project_id::text, p.slug, p.template_kode,
            g.id as guest_id, g.nama, g.kategori, g.kuota, g.qr_token, g.nomor_meja,
            p.published_config as config, p.published_at
       from guests g join projects p on p.id = g.project_id
      where g.token = $1 and g.dihapus_pada is null
        and (not exists (select 1 from orders o where o.project_id = p.id)
             or exists (select 1 from orders o where o.project_id = p.id and o.status = 'lunas'))`,
    [token],
  );
  if (!g || !g.published_at) return null;
  const konfig = bacaJson<Record<string, unknown>>(g.config);
  if (!konfig) return null;

  const sesi = await db.query<Sesi>(
    `select s.id::text, s.nama, s.mulai::text, s.zona, s.lokasi
       from event_sessions s join guests g on g.project_id = s.project_id
      where g.token = $1 order by s.mulai`,
    [token],
  );

  const rows = await db.query<{ session_id: string; status: 'hadir' | 'tidak'; jumlah_orang: number }>(
    `select r.session_id::text, r.status, r.jumlah_orang
       from rsvp r join guests g on g.id = r.guest_id
      where g.token = $1`,
    [token],
  );
  const rsvp: Undangan['rsvp'] = {};
  for (const r of rows) rsvp[r.session_id] = { status: r.status, jumlah: r.jumlah_orang };

  return {
    projectId: g.project_id,
    slug: g.slug,
    templateKode: g.template_kode || 'boarding-pass',
    guest: { id: g.guest_id, nama: g.nama, kategori: g.kategori, kuota: g.kuota, qrToken: g.qr_token, nomorMeja: g.nomor_meja || '' },
    acara: susunAcara(konfig),
    sesi,
    rsvp,
  };
}

export type HasilRsvp = { ok: true; status: 'hadir' | 'tidak'; jumlah: number; guestId: string } | { ok: false; alasan: string };

/* RSVP idempoten: satu baris per tamu per sesi, boleh diubah selama batas waktu belum lewat.
   Kuota ditegakkan trigger database, bukan hanya di sini. */
export async function simpanRsvp(
  db: Db,
  input: { token: string; sessionId: string; status: 'hadir' | 'tidak'; jumlah: number; sekarang?: Date },
): Promise<HasilRsvp> {
  if (!['hadir', 'tidak'].includes(input.status)) return { ok: false, alasan: 'status tidak dikenal' };
  const jumlah = input.status === 'tidak' ? 0 : Math.trunc(input.jumlah);
  if (!Number.isFinite(jumlah) || jumlah < 0) return { ok: false, alasan: 'jumlah orang tidak sah' };

  const [info] = await db.query<{ guest_id: string; kuota: number; batas: string | null }>(
    `select g.id as guest_id, g.kuota, p.published_config->>'batas_rsvp' as batas
       from guests g join projects p on p.id = g.project_id
      where g.token = $1 and g.dihapus_pada is null and p.published_at is not null`,
    [input.token],
  );
  if (!info) return { ok: false, alasan: 'undangan tidak ditemukan' };
  if (info.batas && new Date(info.batas) < (input.sekarang || new Date())) return { ok: false, alasan: 'batas ubah RSVP sudah lewat' };
  if (jumlah > info.kuota) return { ok: false, alasan: `kuota ${info.kuota} orang` };

  await db.query(
    `insert into rsvp (guest_id, session_id, status, jumlah_orang)
     values ($1, $2, $3, $4)
     on conflict (guest_id, session_id)
     do update set status = excluded.status, jumlah_orang = excluded.jumlah_orang, diubah_pada = now()`,
    [info.guest_id, input.sessionId, input.status, jumlah],
  );
  return { ok: true, status: input.status, jumlah, guestId: info.guest_id };
}

export type HasilCheckin =
  | { ok: true; hasil: 'baru'; nama: string; orang: number; waktu: string; guestId: string }
  | { ok: true; hasil: 'sudah'; nama: string; waktu: string; guestId: string }
  | { ok: false; alasan: string };

/* Check-in idempoten: unique (guest_id, session_id) menjamin scan kedua tidak menambah baris.
   Scan kedua mengembalikan waktu scan pertama (PRD F8). */
export async function checkin(
  db: Db,
  input: { qrToken: string; sessionId: string; petugasTgId: number },
): Promise<HasilCheckin> {
  const [g] = await db.query<{ guest_id: string; nama: string; status: string; jumlah: number }>(
    `select g.id as guest_id, g.nama, r.status, r.jumlah_orang as jumlah
       from guests g
       left join rsvp r on r.guest_id = g.id and r.session_id = $2
      where g.qr_token = $1 and g.dihapus_pada is null`,
    [input.qrToken, input.sessionId],
  );
  if (!g) return { ok: false, alasan: 'QR tidak dikenali' };
  if (g.status !== 'hadir') return { ok: false, alasan: 'tamu belum RSVP hadir' };

  const [baru] = await db.query<{ waktu: string }>(
    `insert into checkins (guest_id, session_id, petugas_tg_id)
     values ($1, $2, $3)
     on conflict (guest_id, session_id) do nothing
     returning waktu::text`,
    [g.guest_id, input.sessionId, input.petugasTgId],
  );
  if (baru) return { ok: true, hasil: 'baru', nama: g.nama, orang: g.jumlah, waktu: baru.waktu, guestId: g.guest_id };

  const [lama] = await db.query<{ waktu: string }>(
    `select waktu::text from checkins where guest_id = $1 and session_id = $2`,
    [g.guest_id, input.sessionId],
  );
  return { ok: true, hasil: 'sudah', nama: g.nama, waktu: lama.waktu, guestId: g.guest_id };
}

/* Konteks untuk notifikasi pemilik: nama tamu, nama sesi, project, dan apakah RSVP sudah ada. */
export async function infoRsvp(db: Db, token: string, sessionId: string) {
  const [r] = await db.query<{ project_id: string; nama: string; sesi: string; ada: string; jumlah: number | null }>(
    `select g.project_id::text, g.nama, s.nama as sesi,
            (select count(*)::text from rsvp x where x.guest_id = g.id and x.session_id = s.id) as ada,
            (select x.jumlah_orang from rsvp x where x.guest_id = g.id and x.session_id = s.id limit 1) as jumlah
       from guests g join event_sessions s on s.project_id = g.project_id and s.id = $2::bigint
      where g.token = $1`,
    [token, sessionId],
  );
  if (!r) return null;
  return { projectId: r.project_id, nama: r.nama, sesi: r.sesi, sudahAda: Number(r.ada) > 0, jumlahLama: r.jumlah };
}
