import type { Db } from './db.ts';
import { bacaJson } from './db.ts';
import { ambilUndangan, susunAcara, type Undangan } from './undangan.ts';
import { susunProps, type TautanProps, type UndanganProps } from './undangan-props.ts';
import { daftarUcapan } from './ucapan.ts';
import { POLA_SLUG, slugDariAlias, slugSah } from './slug.ts';
import { cocokTamu } from './nama-tamu.ts';
import { buatKunciTamu } from './kunci-tamu.ts';

/* Rute publik /{slug} dan /{slug}/to/{token}.

   Aturan tampil (semua harus benar):
   - slug ada dan formatnya sah;
   - undangan sudah diterbitkan (published_at terisi, published_config ada);
   - belum diarsipkan dan belum lewat masa aktif;
   - order lunas (project tanpa order dianggap aktif — sama dengan aturan lama).

   Token tamu tetap sumber kebenaran untuk identitas: `ambilUndangan` memverifikasi token,
   lalu di sini token itu harus benar-benar milik project dengan slug yang diminta. */

/* Bentuk slug didefinisikan di lib/slug.ts supaya form dashboard dan rute publik tidak
   pernah berbeda pendapat tentang alamat yang sah. Diekspor ulang di sini karena tes
   dan pemanggil lama mengimpornya dari modul ini. */
export { POLA_SLUG, slugSah };

export const POLA_TOKEN = /^[A-Za-z0-9_-]{32,64}$/;

export type HasilPublik = {
  projectId: number;
  slug: string;
  templateKode: string;
  props: UndanganProps;
  /** Token tamu mentah — dipakai rute foto/musik/QR, tidak pernah dirender. */
  tokenTamu: string | null;
  /** Token QR tamu (acak, tanpa PII). Hanya diisi untuk rute personal. */
  qrToken: string | null;
  /** Id tamu; dipakai membuat kunci bertanda tangan pada tautan ?to=nama. */
  guestId: string | null;
};

/** URL tautan untuk rute baru. Satu tempat, supaya bentuk URL tidak tersebar. */
export function tautanSlug(slug: string, token: string | null, adaMusik: boolean): TautanProps {
  const dasar = token ? `/${slug}/to/${token}` : `/${slug}`;
  return {
    slug,
    musik: adaMusik ? `${dasar}/musik` : null,
    qr: token ? `${dasar}/qr` : null,
    foto: (slot, n) => (n == null ? `${dasar}/foto/${slot}` : `${dasar}/foto/${n}`),
  };
}

/* Slug lama (alias) harus mengarah ke alamat terkini. Dipanggil rute publik hanya setelah
   `ambilPublik` gagal, supaya jalur normal tidak menambah satu query. Null bila slug itu
   memang tidak pernah dipakai. */
export async function slugPengganti(db: Db, slug: string): Promise<string | null> {
  if (!slugSah(slug)) return null;
  return slugDariAlias(db, slug);
}

/* Ambil undangan publik berdasarkan slug + token opsional, lalu rakit props template.
   Mengembalikan null untuk semua keadaan "tidak boleh tampil" — pemanggil cukup 404. */
export async function ambilPublik(
  db: Db,
  slug: string,
  token: string | null,
  sekarang: Date = new Date(),
): Promise<HasilPublik | null> {
  if (!slugSah(slug)) return null;

  if (token) {
    if (!POLA_TOKEN.test(token)) return null;
    const u: Undangan | null = await ambilUndangan(db, token);
    if (!u) return null;
    /* Token acara lain tidak boleh dipakai di slug ini. Data lama tanpa slug ditolak,
       karena alamat publiknya belum jelas. */
    if (!u.slug || u.slug !== slug) return null;
    return rakit(db, u, slug, token, sekarang);
  }

  /* Tanpa token: undangan umum. Baca project dari slug, lalu pakai aturan tampil yang sama. */
  const [p] = await db.query<{
    id: string; published_config: unknown; published_at: string | null;
    expires_at: string | null; diarsip_pada: string | null; template_kode: string;
  }>(
    `select id::text, published_config, published_at::text, expires_at::text,
            diarsip_pada::text, template_kode
       from projects where slug = $1`,
    [slug],
  );
  if (!p) return null;
  if (!p.published_at || p.diarsip_pada) return null;
  if (p.expires_at && new Date(p.expires_at) < sekarang) return null;

  const [lunas] = await db.query<{ n: string }>(
    `select count(*)::text n from orders where project_id = $1 and status = 'lunas'`,
    [p.id],
  );
  const [adaOrder] = await db.query<{ n: string }>(
    `select count(*)::text n from orders where project_id = $1`,
    [p.id],
  );
  if (Number(adaOrder.n) > 0 && Number(lunas.n) === 0) return null;

  const konfig = bacaJson<Record<string, unknown>>(p.published_config);
  if (!konfig) return null;

  const sesi = await db.query<{ id: string; nama: string; mulai: string; zona: string; lokasi: string }>(
    `select id::text, nama, mulai::text, zona, lokasi from event_sessions where project_id = $1 order by mulai`,
    [p.id],
  );

  const props = susunProps(
    {
      projectId: p.id,
      slug,
      acara: susunAcara(konfig),
      sesi,
      rsvp: {},
      guest: null,
      ucapan: await daftarUcapan(db, p.id),
    },
    tautanSlug(slug, null, Boolean(konfig.musik_path)),
    sekarang,
    null,
  );

  return { projectId: Number(p.id), slug, templateKode: p.template_kode || 'boarding-pass', props, tokenTamu: null, qrToken: null, guestId: null };
}

/* Undangan publik yang dipersonalisasi lewat nama: /{slug}?to=budi.
   Tamu dicocokkan dari nama, lalu props dibentuk seperti tautan token tetapi:
   - token asli tidak pernah masuk props/URL (form memakai kunci bertanda tangan);
   - aset memakai rute publik (tanpa token);
   - QR tidak ditampilkan (check-in tetap lewat tautan token).
   Bila nama tidak ada/ambigu, kembalikan undangan umum. */
export async function ambilPublikNama(
  db: Db,
  slug: string,
  kode: string,
  sekarang: Date = new Date(),
): Promise<HasilPublik | null> {
  const umum = await ambilPublik(db, slug, null, sekarang);
  if (!umum) return null;

  const tamu = await db.query<{ id: string; nama: string; token: string }>(
    `select id::text, nama, token from guests
      where project_id = $1::bigint and dihapus_pada is null`,
    [umum.projectId],
  );
  const cocok = cocokTamu(tamu, kode);
  if (!cocok) return umum;

  const personal = await ambilPublik(db, slug, cocok.token, sekarang);
  if (!personal?.guestId) return umum;

  const tautan = tautanSlug(slug, null, Boolean(personal.props.acara.musikPath));
  const kunci = buatKunciTamu(personal.projectId, personal.guestId);

  return {
    ...personal,
    tokenTamu: null,
    qrToken: null,
    props: {
      ...personal.props,
      tautan,
      tamu: personal.props.tamu ? { ...personal.props.tamu, qrUrl: null } : null,
      aksiRsvp: personal.props.aksiRsvp ? { ...personal.props.aksiRsvp, kunci } : null,
      aksiUcapan: personal.props.aksiUcapan ? { ...personal.props.aksiUcapan, kunci } : null,
      statusRsvp: null,
      statusUcapan: null,
    },
  };
}

async function rakit(db: Db, u: Undangan, slug: string, token: string, sekarang: Date): Promise<HasilPublik> {
  const ucapan = await daftarUcapan(db, u.projectId);
  const props = susunProps(
    {
      projectId: u.projectId,
      slug,
      acara: u.acara,
      sesi: u.sesi,
      rsvp: u.rsvp,
      guest: u.guest,
      ucapan,
    },
    tautanSlug(slug, token, Boolean(u.acara.musikPath)),
    sekarang,
    token,
  );
  return { projectId: Number(u.projectId), slug, templateKode: u.templateKode, props, tokenTamu: token, qrToken: u.guest.qrToken, guestId: u.guest.id };
}
