import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik, ambilPublikNama, slugPengganti } from '@/lib/undangan-publik';
import { templateUntuk } from '@/app/u/_template/index';
import '@/app/u/_template/daftar';
import { catatMetrik } from '@/lib/metrik';

export const dynamic = 'force-dynamic';

type Query = { to?: string; rsvp?: string; ucapan?: string };
type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Query> };

/* Alamat lama yang sudah diganti tetap hidup: dialihkan permanen ke slug terkini.
   Dicek hanya saat undangan tidak ketemu, jadi jalur normal tidak menambah query. */
async function cariSlugLama(slug: string): Promise<string | null> {
  if (!dbSiap()) return null;
  return slugPengganti(await getDb(), slug).catch(() => null);
}

async function muat(slug: string, q: Query = {}) {
  if (!dbSiap()) return null;
  const db = await getDb();
  /* ?to=budi mempersonalisasi undangan dari nama tamu. Bila nama tidak ada atau
     ambigu, ambilPublikNama mengembalikan undangan umum (bukan 404). */
  const h = q.to
    ? await ambilPublikNama(db, slug, q.to).catch(() => null)
    : await ambilPublik(db, slug, null).catch(() => null);
  if (h) return h;
  const baru = await cariSlugLama(slug);
  if (baru && baru !== slug) {
    const sisa = new URLSearchParams();
    if (q.to) sisa.set('to', q.to);
    if (q.rsvp) sisa.set('rsvp', q.rsvp);
    if (q.ucapan) sisa.set('ucapan', q.ucapan);
    const ekor = sisa.toString();
    redirect(`/${baru}${ekor ? `?${ekor}` : ''}`);
  }
  return null;
}

export async function generateMetadata({ params, searchParams }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { to } = await searchParams;
  const h = await muat(slug, { to });
  if (!h) return { title: 'Undangan tidak ditemukan', robots: { index: false, follow: false } };
  const nama = [h.props.acara.nama1, h.props.acara.nama2].filter(Boolean).join(' & ');
  const tanggal = h.props.sesi?.[0]?.waktuTeks || '';
  /* openGraph di Next TIDAK diwarisi sebagian: begitu segmen ini mendefinisikan
     openGraph, images/description dari layout ikut hilang. Karena itu semuanya
     ditulis ulang di sini — kalau tidak, pratinjau tautan tamu jadi kosong. */
  const og = new URLSearchParams();
  if (nama) og.set('nama', nama);
  if (tanggal) og.set('tanggal', tanggal);
  const label = templateUntuk(h.templateKode)?.nama;
  if (label) og.set('label', label);
  /* URL absolut mengikuti domain yang dipakai pengunjung (nusainvite.web.id atau
     domain Vercel), bukan APP_URL yang bisa ketinggalan saat domain berganti. */
  const hd = await headers();
  const host = hd.get('x-forwarded-host') || hd.get('host') || 'www.nusainvite.web.id';
  const proto = hd.get('x-forwarded-proto') || 'https';
  const asal = `${proto}://${host}`;
  const gambar = `${asal}/og${og.toString() ? `?${og}` : ''}`;
  const deskripsi = h.props.tamu
    ? `Undangan untuk ${h.props.tamu.nama}${tanggal ? ` · ${tanggal}` : ''}.`
    : `Undangan pernikahan ${nama || ''}${tanggal ? ` · ${tanggal}` : ''}. Kami menantikan kehadiran Anda.`;
  return {
    title: nama ? `${nama} — Undangan` : 'Undangan Pernikahan',
    description: deskripsi,
    alternates: { canonical: `${asal}/${slug}` },
    openGraph: {
      title: nama || 'Undangan Pernikahan',
      description: deskripsi,
      type: 'website',
      locale: 'id_ID',
      siteName: 'Nusainvite',
      url: `${asal}/${slug}`,
      images: [{ url: gambar, width: 1200, height: 630, alt: nama ? `Undangan ${nama}` : 'Undangan pernikahan' }],
    },
    twitter: { card: 'summary_large_image', images: [gambar] },
    robots: { index: true, follow: true },
  };
}

/* Undangan publik: umum (/{slug}) atau personal lewat nama (/{slug}?to=budi).
   Status RSVP/ucapan dari query ditampilkan kembali setelah form POST. */
export default async function HalamanUndangan({ params, searchParams }: Params) {
  const { slug } = await params;
  const q = await searchParams;
  const h = await muat(slug, q);
  if (!h) notFound();

  await catatMetrik(await getDb(), { projectId: h.projectId, nama: 'buka_undangan' });

  const entri = templateUntuk(h.templateKode);
  if (!entri) {
    return (
      <main style={{ padding: 40, fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
        <h1 style={{ fontSize: 20 }}>Template belum siap</h1>
        <p style={{ color: '#55617A' }}>Undangan ini memakai template yang belum tersedia. Hubungi panitia.</p>
      </main>
    );
  }

  const bacaStatus = (v?: string) => (v ? (v === 'ok' ? 'ok' : decodeURIComponent(v)) : null);
  const props = {
    ...h.props,
    statusRsvp: bacaStatus(q.rsvp),
    statusUcapan: bacaStatus(q.ucapan),
  };

  return entri.Komponen(props);
}
