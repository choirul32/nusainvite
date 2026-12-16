import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara } from '@/lib/acara';
import { susunProps, type UndanganProps } from '@/lib/undangan-props';
import { susunAcara } from '@/lib/undangan';
import { daftarUcapan } from '@/lib/ucapan';
import { templateUntuk } from '@/app/(publik)/u/_template/index';
import '@/app/(publik)/u/_template/daftar';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Pratinjau draf', robots: { index: false, follow: false } };

/* Pratinjau draf untuk admin, dimuat di iframe editor (/dasbor/undangan/[id]).
   Di luar /dasbor supaya tidak ikut kerangka menu dashboard. Sengaja TIDAK memakai token
   pratinjau klien: membuat token menandai pratinjau "sudah dikirim" (status Menunggu ACC). */
export default async function PratinjauAdmin({ params }: { params: Promise<{ id: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  const projectId = Number((await params).id);
  if (!Number.isInteger(projectId) || projectId <= 0) notFound();
  const a = await ambilAcara(s.db, projectId);
  if (!a) notFound();

  const dasar = `/dasbor/undangan/${projectId}`;
  const props: UndanganProps = {
    ...susunProps(
      {
        projectId,
        acara: susunAcara(a.draft as unknown as Record<string, unknown>),
        sesi: a.sesi,
        rsvp: {},
        guest: { nama: 'Nama Tamu Contoh', kategori: 'Keluarga', kuota: 2, qrToken: null, nomorMeja: 'Meja 7' },
        ucapan: await daftarUcapan(s.db, projectId),
      },
      { slug: null, musik: a.draft.musik_path ? `${dasar}/musik` : null, qr: null, foto: (slot, n) => `${dasar}/foto/${n == null ? slot : n}` },
      new Date(),
      /* Bukan token tamu: form RSVP/ucapan tidak aktif. */
      null,
    ),
    pratinjau: true,
  };

  const entri = templateUntuk(a.draft.tema || 'boarding-pass');
  return entri ? entri.Komponen(props) : (
    <main style={{ padding: 40, fontFamily: 'system-ui, sans-serif', textAlign: 'center' }}>
      <h1 style={{ fontSize: 20 }}>Template belum siap</h1>
    </main>
  );
}
