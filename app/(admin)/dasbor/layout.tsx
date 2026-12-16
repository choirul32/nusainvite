import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ringkasPesanan } from '@/lib/pesanan-dasbor';
import { Toast } from './_ui/klien';
import { Kerangka } from './_kerangka/kerangka';
import './dasbor.css';

export const dynamic = 'force-dynamic';

/* Kerangka dashboard admin (email + sandi). Semua halaman di bawah /dasbor wajib lewat
   sini, jadi pemeriksaan sesi cukup di satu tempat. Tampilan kerangka: ./_kerangka (v2). */
export default async function LayoutDasbor({ children }: { children: React.ReactNode }) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  const { menungguVerifikasi } = await ringkasPesanan(s.db);
  const inisial = (s.admin.nama || s.admin.email).trim().charAt(0).toUpperCase();

  return (
    <Kerangka email={s.admin.email} inisial={inisial} buktiBaru={menungguVerifikasi}>
      {children}
      <Suspense fallback={null}>
        <Toast />
      </Suspense>
    </Kerangka>
  );
}
