import Link from 'next/link';

export const metadata = { title: 'Masuk — Nusainvite' };
export const dynamic = 'force-dynamic';

const kartu: React.CSSProperties = { width: '100%', maxWidth: 380, background: '#fff', borderRadius: 18, padding: '26px 22px' };
const label: React.CSSProperties = { fontSize: 12, color: '#55617A', letterSpacing: '.06em' };
const input: React.CSSProperties = {
  fontSize: 16, padding: '12px 12px', borderRadius: 12, border: '1.5px solid #C9D0E0',
  color: '#14233B', background: '#F6F7FB', width: '100%', boxSizing: 'border-box',
};
const tombol: React.CSSProperties = {
  background: '#F2A93B', color: '#14233B', border: 0, borderRadius: 12,
  padding: '13px 16px', fontWeight: 700, fontSize: 15, cursor: 'pointer', width: '100%',
};

/* Pintu masuk pengelola. Dua cara:
   - email + kata sandi (admin dashboard), default;
   - kode 8 huruf dari bot Telegram (/masuk) untuk admin lama dan petugas.
   Tab dipilih lewat ?tab= agar tetap bisa dipakai tanpa JavaScript. */
export default async function Masuk({ searchParams }: {
  searchParams: Promise<{ tab?: string; kode?: string; err?: string }>;
}) {
  const p = await searchParams;
  const tab = p.tab === 'kode' ? 'kode' : 'email';
  const galat = p.err || '';

  return (
    <main style={{ minHeight: '100vh', background: '#14233B', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={kartu}>
        <div style={{ fontSize: 10, letterSpacing: '.18em', color: '#55617A' }}>NUSAINVITE</div>
        <h1 style={{ fontSize: 22, margin: '6px 0 8px', color: '#14233B' }}>Masuk ke dashboard</h1>

        <div role="tablist" style={{ display: 'flex', gap: 6, margin: '0 0 16px' }}>
          <Link
            href="/masuk?tab=email"
            role="tab"
            aria-selected={tab === 'email'}
            style={{
              flex: 1, textAlign: 'center', padding: '9px 8px', borderRadius: 10, fontSize: 13,
              textDecoration: 'none', fontWeight: tab === 'email' ? 700 : 400,
              background: tab === 'email' ? '#14233B' : '#F0F1F6',
              color: tab === 'email' ? '#fff' : '#55617A',
            }}
          >
            Email &amp; sandi
          </Link>
          <Link
            href="/masuk?tab=kode"
            role="tab"
            aria-selected={tab === 'kode'}
            style={{
              flex: 1, textAlign: 'center', padding: '9px 8px', borderRadius: 10, fontSize: 13,
              textDecoration: 'none', fontWeight: tab === 'kode' ? 700 : 400,
              background: tab === 'kode' ? '#14233B' : '#F0F1F6',
              color: tab === 'kode' ? '#fff' : '#55617A',
            }}
          >
            Kode bot
          </Link>
        </div>

        {galat ? (
          <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 12px', borderRadius: 10, fontSize: 14, margin: '0 0 14px' }}>
            {galat}
          </p>
        ) : null}

        {tab === 'email' ? (
          <>
            <p style={{ color: '#55617A', lineHeight: 1.6, fontSize: 14, margin: '0 0 16px' }}>
              Untuk admin Nusainvite. Akun dibuat oleh pengelola sistem.
            </p>
            <form action="/api/auth/masuk" method="post" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label htmlFor="email" style={label}>EMAIL</label>
              <input
                id="email" name="email" type="email" required autoComplete="username"
                placeholder="nama@nusainvite.web.id" style={input}
              />
              <label htmlFor="sandi" style={label}>KATA SANDI</label>
              <input
                id="sandi" name="sandi" type="password" required autoComplete="current-password"
                placeholder="••••••••••" style={input}
              />
              <button type="submit" style={tombol}>Masuk</button>
            </form>
            <p style={{ fontSize: 12, color: '#55617A', marginTop: 14, lineHeight: 1.5 }}>
              Lupa kata sandi? Hubungi admin lain untuk membuat ulang lewat <code>npm run admin:tambah</code>.
            </p>
          </>
        ) : (
          <>
            <p style={{ color: '#55617A', lineHeight: 1.6, fontSize: 14, margin: '0 0 16px' }}>
              Buka bot Telegram Nusainvite, kirim <code>/masuk</code>, lalu tempel kode 8 huruf yang dikirim bot.
            </p>
            <form action="/api/auth/kode" method="post" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label htmlFor="kode" style={label}>KODE MASUK</label>
              <input
                id="kode" name="kode" defaultValue={p.kode || ''} placeholder="ABCD-EFGH"
                autoComplete="one-time-code" autoCapitalize="characters" spellCheck={false}
                maxLength={12} required
                style={{ ...input, fontSize: 20, letterSpacing: '.18em', textTransform: 'uppercase', textAlign: 'center' }}
              />
              <button type="submit" style={tombol}>Masuk</button>
            </form>
            <p style={{ fontSize: 12, color: '#55617A', marginTop: 14, lineHeight: 1.5 }}>
              Kode berlaku 15 menit dan hanya bisa dipakai sekali.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
