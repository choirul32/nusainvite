import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik, slugPengganti, slugSah } from '@/lib/undangan-publik';
import { templateUntuk } from '@/app/(publik)/u/_template/index';
import '@/app/(publik)/u/_template/daftar';
import { catatMetrik } from '@/lib/metrik';

export const dynamic = 'force-dynamic';

type Params = {
  params: Promise<{ slug: string; token: string }>;
  searchParams: Promise<{ rsvp?: string; ucapan?: string }>;
};

/* Tautan personal yang sudah beredar memakai slug saat dikirim. Bila slug diganti,
   alamat lama tetap harus membuka undangan yang sama — dialihkan ke slug terkini
   dengan token dan query yang utuh (mis. status RSVP). */
async function muat(slug: string, token: string, q: { rsvp?: string; ucapan?: string }) {
  if (!dbSiap()) return null;
  const db = await getDb();
  const h = await ambilPublik(db, slug, token).catch(() => null);
  if (h) return h;
  if (!slugSah(slug)) return null;
  const baru = await slugPengganti(db, slug).catch(() => null);
  if (baru && baru !== slug) {
    const sisa = new URLSearchParams();
    if (q.rsvp) sisa.set('rsvp', q.rsvp);
    if (q.ucapan) sisa.set('ucapan', q.ucapan);
    const ekor = sisa.toString();
    redirect(`/${baru}/to/${token}${ekor ? `?${ekor}` : ''}`);
  }
  return null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, token } = await params;
  const h = await muat(slug, token, {});
  if (!h) return { title: 'Undangan tidak ditemukan', robots: { index: false, follow: false } };
  const nama = [h.props.acara.nama1, h.props.acara.nama2].filter(Boolean).join(' & ');
  const judul = nama ? `${nama} — Undangan` : 'Undangan Pernikahan';
  return {
    title: judul,
    description: h.props.tamu ? `Undangan untuk ${h.props.tamu.nama}.` : 'Kami menantikan kehadiran Anda.',
    openGraph: { title: judul, type: 'website' },
    /* Tautan personal tidak boleh diindeks mesin pencari. */
    robots: { index: false, follow: false },
  };
}

/* Undangan personal: /{slug}/to/{token}. Nama tamu, nomor meja, RSVP, dan QR ada di sini. */
export default async function HalamanTamu({ params, searchParams }: Params) {
  const { slug, token } = await params;
  const { rsvp, ucapan } = await searchParams;
  const h = await muat(slug, token, { rsvp, ucapan });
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

  /* Status query diteruskan ke template sebagai data siap tampil. */
  const bacaStatus = (v?: string) => (v ? (v === 'ok' ? 'ok' : decodeURIComponent(v)) : null);
  const props = {
    ...h.props,
    statusRsvp: bacaStatus(rsvp),
    statusUcapan: bacaStatus(ucapan),
  };

  return entri.Komponen(props);
}
