import Link from 'next/link';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ringkasPesanan } from '@/lib/pesanan-dasbor';
import { MenuUtama, Toast } from './_ui/klien';
import './dasbor.css';

export const dynamic = 'force-dynamic';

/* Kerangka dashboard admin (email + sandi). Semua halaman di bawah /dasbor wajib lewat
   sini, jadi pemeriksaan sesi cukup di satu tempat. HP: menu bawah; laptop: sidebar. */
export default async function LayoutDasbor({ children }: { children: React.ReactNode }) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  const { menungguVerifikasi } = await ringkasPesanan(s.db);
  const inisial = (s.admin.nama || s.admin.email).trim().charAt(0).toUpperCase();

  return (
    <div className="ds">
      <header className="ds-atas">
        <Link href="/dasbor" className="ds-merek">
          <small>NUSAINVITE</small>
          <strong>Dashboard</strong>
        </Link>
        <details className="ds-profil">
          <summary aria-label="Menu profil"><span>{inisial}</span></summary>
          <div className="ds-profil-menu">
            <p>{s.admin.email}</p>
            <Link href="/dasbor/template">Template</Link>
            <form action="/api/auth/keluar" method="post">
              <button type="submit">Keluar</button>
            </form>
          </div>
        </details>
      </header>
      <div className="ds-badan">
        <MenuUtama buktiBaru={menungguVerifikasi} />
        <main className="ds-isi">{children}</main>
      </div>
      <Suspense fallback={null}>
        <Toast />
      </Suspense>
    </div>
  );
}
