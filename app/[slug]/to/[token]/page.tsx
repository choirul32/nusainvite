import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDb, dbSiap } from '@/lib/db';
import { ambilPublik } from '@/lib/undangan-publik';
import { templateUntuk } from '@/app/u/_template/index';
import '@/app/u/_template/daftar';
import { catatMetrik } from '@/lib/metrik';

export const dynamic = 'force-dynamic';

type Params = {
  params: Promise<{ slug: string; token: string }>;
  searchParams: Promise<{ rsvp?: string; ucapan?: string }>;
};

async function muat(slug: string, token: string) {
  if (!dbSiap()) return null;
  return ambilPublik(await getDb(), slug, token).catch(() => null);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug, token } = await params;
  const h = await muat(slug, token);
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
  const h = await muat(slug, token);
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
