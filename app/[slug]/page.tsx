import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik, slugPengganti } from '@/lib/undangan-publik';
import { templateUntuk } from '@/app/u/_template/index';
import '@/app/u/_template/daftar';
import { catatMetrik } from '@/lib/metrik';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ slug: string }> };

/* Alamat lama yang sudah diganti tetap hidup: dialihkan permanen ke slug terkini.
   Dicek hanya saat undangan tidak ketemu, jadi jalur normal tidak menambah query. */
async function cariSlugLama(slug: string): Promise<string | null> {
  if (!dbSiap()) return null;
  return slugPengganti(await getDb(), slug).catch(() => null);
}

async function muat(slug: string) {
  if (!dbSiap()) return null;
  const h = await ambilPublik(await getDb(), slug, null).catch(() => null);
  if (h) return h;
  const baru = await cariSlugLama(slug);
  if (baru && baru !== slug) redirect(`/${baru}`);
  return null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const h = await muat(slug);
  if (!h) return { title: 'Undangan tidak ditemukan', robots: { index: false, follow: false } };
  const nama = [h.props.acara.nama1, h.props.acara.nama2].filter(Boolean).join(' & ');
  return {
    title: nama ? `${nama} — Undangan` : 'Undangan Pernikahan',
    description: 'Kami menantikan kehadiran Anda di hari bahagia kami.',
    openGraph: { title: nama || 'Undangan Pernikahan', type: 'website' },
    robots: { index: true, follow: true },
  };
}

/* Undangan umum (tanpa nama tamu): dibuka dari tautan yang dibagikan bebas.
   RSVP tidak tersedia di sini — jawaban tamu butuh tautan personal. */
export default async function HalamanUndangan({ params }: Params) {
  const { slug } = await params;
  const h = await muat(slug);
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

  return entri.Komponen(h.props);
}
