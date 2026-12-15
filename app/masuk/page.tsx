import Link from 'next/link';
import { FormNatif, TombolNatif } from '../dasbor/_ui/klien';

export const metadata = { title: 'Masuk — Nusainvite' };
export const dynamic = 'force-dynamic';

const kartu: React.CSSProperties = { width: '100%', maxWidth: 380, background: '#fff', borderRadius: 18, padding: '26px 22px' };
const label: React.CSSProperties = { fontSize: 12, color: '#55617A', letterSpacing: '.06em', display: 'block', marginBottom: 5 };
const input: React.CSSProperties = {
  fontSize: 16, padding: '12px 12px', borderRadius: 12, border: '1.5px solid #C9D0E0',
  color: '#14233B', background: '#F6F7FB', width: '100%', boxSizing: 'border-box',
};
const tombol: React.CSSProperties = {
  background: '#F2A93B', color: '#14233B', border: 0, borderRadius: 12,
  padding: '13px 16px', fontWeight: 700, fontSize: 15, cursor: 'pointer', width: '100%',
};

/* Pintu masuk pengelola: email + kata sandi. Petugas check-in tidak lewat sini;
   mereka memakai link akses yang dibuat admin dari dashboard (tab Petugas). */
export default async function Masuk({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const p = await searchParams;
  const galat = p.err || '';

  return (
    <main style={{ minHeight: '100vh', background: '#14233B', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={kartu}>
        <div style={{ fontSize: 10, letterSpacing: '.18em', color: '#55617A' }}>NUSAINVITE</div>
        <h1 style={{ fontSize: 22, margin: '6px 0 8px', color: '#14233B' }}>Masuk ke dashboard</h1>
        <p style={{ fontSize: 13.5, color: '#55617A', margin: '0 0 16px', lineHeight: 1.55 }}>
          Untuk admin dan pemilik acara. Petugas check-in cukup memakai link dari admin.
        </p>

        {galat ? (
          <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 12px', borderRadius: 10, fontSize: 13.5, margin: '0 0 14px' }}>
            {galat}
          </p>
        ) : null}

        <FormNatif action="/api/auth/masuk" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label htmlFor="email" style={label}>EMAIL</label>
          <input id="email" name="email" type="email" required autoComplete="username" placeholder="nama@nusainvite.web.id" style={input} />
          <label htmlFor="sandi" style={label}>KATA SANDI</label>
          <input id="sandi" name="sandi" type="password" required autoComplete="current-password" placeholder="••••••••••" style={input} />
          <TombolNatif kelas="" gaya={tombol} teksProses="Memproses…">Masuk</TombolNatif>
        </FormNatif>

        <p style={{ fontSize: 12, color: '#55617A', marginTop: 14, lineHeight: 1.5 }}>
          Lupa sandi? Atur ulang dari laptop pengelola: <code>npm run admin:tambah</code>.
        </p>
        <p style={{ marginTop: 6 }}>
          <Link href="/" style={{ fontSize: 12.5, color: '#2C5FA8' }}>← Kembali ke halaman utama</Link>
        </p>
      </div>
    </main>
  );
}
