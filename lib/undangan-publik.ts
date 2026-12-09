import type { Db } from './db.ts';
import { bacaJson } from './db.ts';
import { ambilUndangan, susunAcara, type Undangan } from './undangan.ts';
import { susunProps, type TautanProps, type UndanganProps } from './undangan-props.ts';
import { daftarUcapan } from './ucapan.ts';
import { POLA_SLUG, slugDariAlias, slugSah } from './slug.ts';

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

  return { projectId: Number(p.id), slug, templateKode: p.template_kode || 'boarding-pass', props, tokenTamu: null, qrToken: null };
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
  return { projectId: Number(u.projectId), slug, templateKode: u.templateKode, props, tokenTamu: token, qrToken: u.guest.qrToken };
}
