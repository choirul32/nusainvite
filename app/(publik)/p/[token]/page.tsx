import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDb, dbSiap } from '@/lib/db';
import { acaraDariTokenPratinjau, hashDraft, statusPersetujuan } from '@/lib/persetujuan';
import { susunProps, tautanPratinjau, type UndanganProps } from '@/lib/undangan-props';
import { susunAcara } from '@/lib/undangan';
import { daftarUcapan } from '@/lib/ucapan';
import { daftarRevisi, BAGIAN } from '@/lib/revisi';
import { templateUntuk } from '@/app/(publik)/u/_template/index';
import '@/app/(publik)/u/_template/daftar';

export const dynamic = 'force-dynamic';

/* Pratinjau klien juga dibagikan lewat WhatsApp, jadi metanya harus lengkap.
   openGraph tidak diwarisi dari layout — images wajib ditulis ulang. */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const dasar: Metadata = { title: 'Pratinjau undangan', robots: { index: false, follow: false } };
  if (!dbSiap()) return dasar;
  const a = await acaraDariTokenPratinjau(await getDb(), token).catch(() => null);
  if (!a) return dasar;
  const konf = a.draft ?? a.terbit;
  const nama = [konf?.nama1, konf?.nama2].filter(Boolean).join(' & ');
  const hd = await headers();
  const host = hd.get('x-forwarded-host') || hd.get('host') || 'www.nusainvite.web.id';
  const asal = `${hd.get('x-forwarded-proto') || 'https'}://${host}`;
  const gambar = `${asal}/og${nama ? `?${new URLSearchParams({ nama, label: 'Pratinjau' })}` : ''}`;
  return {
    ...dasar,
    description: `Pratinjau undangan ${nama}. Mohon periksa lalu setujui atau minta revisi.`,
    openGraph: {
      title: `Pratinjau undangan ${nama}`,
      description: 'Mohon periksa undangan Anda, lalu setujui atau minta revisi.',
      type: 'website',
      locale: 'id_ID',
      siteName: 'Nusainvite',
      images: [{ url: gambar, width: 1200, height: 630, alt: `Pratinjau undangan ${nama}` }],
    },
    twitter: { card: 'summary_large_image', images: [gambar] },
  };
}

type Params = {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ setuju?: string; revisi?: string; err?: string; n?: string }>;
};

const LABEL_BAGIAN: Record<string, string> = {
  mempelai: 'Mempelai & foto',
  acara: 'Acara & sesi',
  galeri: 'Galeri',
  amplop: 'Amplop digital',
  musik: 'Musik',
  teks: 'Teks & kutipan',
  template: 'Template',
};

/* Pratinjau untuk klien lewat tautan bertoken (tanpa login).
   Menampilkan versi DRAFT dengan tamu contoh, plus dua aksi: Setuju atau Minta revisi
   per bagian. Semua template didukung — bukan hanya tema biru seperti versi lama. */
export default async function PratinjauKlien({ params, searchParams }: Params) {
  const { token } = await params;
  const q = await searchParams;
  if (!dbSiap()) notFound();

  const db = await getDb();
  const a = await acaraDariTokenPratinjau(db, token);
  if (!a) notFound();

  const [hash, status, revisi, ucapan] = await Promise.all([
    hashDraft(db, a.projectId),
    statusPersetujuan(db, a.projectId),
    daftarRevisi(db, a.projectId),
    daftarUcapan(db, a.projectId),
  ]);

  const props: UndanganProps = {
    ...susunProps(
      {
        projectId: a.projectId,
        acara: susunAcara(a.draft as unknown as Record<string, unknown>),
        sesi: a.sesi,
        rsvp: {},
        guest: { nama: 'Nama Tamu Contoh', kategori: 'Keluarga', kuota: 2, qrToken: null, nomorMeja: 'Meja 7' },
        ucapan,
      },
      /* Aset pratinjau memakai rute /p/<token>/... milik halaman ini. */
      tautanPratinjau(token, a.draft.musik_path ? `/p/${token}/musik` : null),
      new Date(),
      /* Token pratinjau bukan token tamu: form RSVP/ucapan tidak boleh aktif di sini. */
      null,
    ),
    pratinjau: true,
  };

  const entri = templateUntuk(a.draft.tema || 'boarding-pass');
  const hash16 = (hash || '').slice(0, 16);
  const terbuka = revisi.filter((r) => r.status === 'terbuka');

  return (
    <>
      <div style={{
        position: 'fixed', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 90,
        background: '#14233b', color: '#fff', fontSize: 11, fontWeight: 700,
        padding: '4px 12px', borderRadius: 999, letterSpacing: '0.04em',
      }}>
        PRATINJAU · versi draft
      </div>

      {entri ? entri.Komponen(props) : (
        <main style={{ padding: 40, fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
          <h1 style={{ fontSize: 20 }}>Template belum siap</h1>
          <p style={{ color: '#55617A' }}>Undangan ini memakai template yang belum tersedia.</p>
        </main>
      )}

      {/* Panel keputusan — di atas template, tetap terbaca di layar kecil. */}
      <section style={{
        position: 'relative', zIndex: 95, maxWidth: 720, margin: '0 auto 28px',
        background: '#fffdf9', border: '1px solid #d9cbbd', borderRadius: 14,
        padding: 18, fontFamily: 'system-ui, -apple-system, sans-serif', color: '#14233b',
      }}>
        <div style={{ fontSize: 11, letterSpacing: '.14em', color: '#6f6159', marginBottom: 6 }}>
          KEPUTUSAN ANDA
        </div>

        {q.err ? (
          <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 12px', borderRadius: 10, fontSize: 13.5, margin: '0 0 12px' }}>
            {q.err}
          </p>
        ) : null}
        {q.setuju === 'ok' ? (
          <p role="status" style={{ background: '#D5EBDD', color: '#1B7A4B', padding: '10px 12px', borderRadius: 10, fontSize: 13.5, margin: '0 0 12px' }}>
            Terima kasih. Undangan ini sudah Anda setujui; admin akan menerbitkannya.
          </p>
        ) : null}
        {q.revisi === 'ok' ? (
          <p role="status" style={{ background: '#FCEBC9', color: '#8A5B14', padding: '10px 12px', borderRadius: 10, fontSize: 13.5, margin: '0 0 12px' }}>
            Catatan revisi terkirim{q.n ? ` (${q.n} bagian)` : ''}. Admin akan mengirim pratinjau baru.
          </p>
        ) : null}

        <p style={{ fontSize: 13.5, lineHeight: 1.7, margin: '0 0 12px', color: '#3b2f2a' }}>
          Periksa nama, tanggal, lokasi, foto, dan amplop. Status saat ini:{' '}
          <strong>
            {status === 'disetujui' ? 'sudah Anda setujui'
              : status === 'revisi' ? 'menunggu perbaikan dari admin'
              : status === 'berubah' ? 'isi sudah berubah, perlu disetujui ulang'
              : status === 'menunggu' ? 'menunggu keputusan Anda'
              : 'belum ada pratinjau'}
          </strong>.
        </p>

        {terbuka.length > 0 ? (
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 11, letterSpacing: '.1em', color: '#6f6159', marginBottom: 4 }}>
              CATATAN ANDA YANG BELUM SELESAI
            </div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#3b2f2a', lineHeight: 1.8 }}>
              {terbuka.map((r) => (
                <li key={r.id}>
                  <strong>{LABEL_BAGIAN[r.bagian] || r.bagian}:</strong> {r.catatan}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <form action="/api/pratinjau" method="post" style={{ marginBottom: 12 }}>
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="h" value={hash16} />
          <input type="hidden" name="aksi" value="setuju" />
          <button
            type="submit"
            style={{
              background: '#1B7A4B', color: '#fff', border: 0, borderRadius: 11,
              padding: '13px 20px', fontSize: 14.5, fontWeight: 700, cursor: 'pointer', width: '100%',
            }}
          >
            Setuju — undangan ini sudah benar
          </button>
        </form>

        <details>
          <summary style={{ cursor: 'pointer', fontSize: 13.5, fontWeight: 600, color: '#8A5B14' }}>
            Ada yang perlu diubah? Tulis catatan per bagian
          </summary>
          <form action="/api/pratinjau" method="post" style={{ display: 'grid', gap: 8, marginTop: 10 }}>
            <input type="hidden" name="token" value={token} />
            <input type="hidden" name="aksi" value="revisi" />
            {BAGIAN.map((b) => (
              <label key={b} style={{ display: 'grid', gap: 3 }}>
                <span style={{ fontSize: 11.5, color: '#6f6159', letterSpacing: '.04em' }}>
                  {LABEL_BAGIAN[b].toUpperCase()}
                </span>
                <input
                  name={`revisi_${b}`}
                  maxLength={500}
                  placeholder="Kosongkan bila bagian ini sudah benar"
                  style={{ padding: '9px 11px', borderRadius: 9, border: '1.5px solid #d9cbbd', fontSize: 13.5 }}
                />
              </label>
            ))}
            <button
              type="submit"
              style={{
                background: '#8A5B14', color: '#fff', border: 0, borderRadius: 11,
                padding: '12px 18px', fontSize: 14, fontWeight: 700, cursor: 'pointer', marginTop: 4,
              }}
            >
              Kirim catatan revisi
            </button>
          </form>
        </details>
      </section>
    </>
  );
}
