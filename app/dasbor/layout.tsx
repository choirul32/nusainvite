import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';

export const dynamic = 'force-dynamic';

const TAUTAN = [
  { href: '/dasbor', label: 'Ringkasan' },
  { href: '/dasbor/pesanan', label: 'Pesanan' },
  { href: '/dasbor/undangan', label: 'Undangan' },
  { href: '/dasbor/template', label: 'Template' },
];

/* Kerangka dashboard admin v2 (email + sandi). Semua halaman di bawah /dasbor
   wajib lewat sini, jadi pemeriksaan sesi cukup di satu tempat. */
export default async function LayoutDasbor({ children }: { children: React.ReactNode }) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');

  return (
    <div style={{ minHeight: '100vh', background: '#FAF9F5', color: '#14233B' }}>
      <header style={{
        background: '#14233B', color: '#fff', padding: '14px 20px',
        display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
          <span style={{ fontSize: 10, letterSpacing: '.18em', color: '#F2A93B' }}>NUSAINVITE</span>
          <strong style={{ fontSize: 15 }}>Dashboard</strong>
        </div>
        <nav aria-label="Menu dashboard" style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {TAUTAN.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              style={{ color: '#C9D0E0', textDecoration: 'none', fontSize: 13, padding: '6px 10px', borderRadius: 8 }}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 12, color: '#A9B6CC' }}>{s.admin.email}</span>
          <form action="/api/auth/keluar" method="post" style={{ margin: 0 }}>
            <button
              type="submit"
              style={{
                background: 'transparent', color: '#F2A93B', border: '1px solid #3A4A66',
                borderRadius: 9, padding: '6px 12px', fontSize: 12, cursor: 'pointer',
              }}
            >
              Keluar
            </button>
          </form>
        </div>
      </header>
      <main style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 20px 60px' }}>{children}</main>
    </div>
  );
}
