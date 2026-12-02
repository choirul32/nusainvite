export const metadata = { title: 'Masuk — Nusainvite' };
export const dynamic = 'force-dynamic';

/* Pintu masuk untuk pemilik/petugas yang membuka dashboard di browser biasa
   (bukan Mini App Telegram). Kodenya didapat dari perintah /masuk di bot. */
export default async function Masuk({ searchParams }: {
  searchParams: Promise<{ kode?: string; err?: string }>;
}) {
  const p = await searchParams;
  const kode = p.kode || '';
  const galat = p.err || '';

  return (
    <main style={{ minHeight: '100vh', background: '#14233B', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <div style={{ width: '100%', maxWidth: 380, background: '#fff', borderRadius: 18, padding: '26px 22px' }}>
        <div style={{ fontSize: 10, letterSpacing: '.18em', color: '#55617A' }}>NUSAINVITE</div>
        <h1 style={{ fontSize: 22, margin: '6px 0 8px', color: '#14233B' }}>Masuk ke dashboard</h1>
        <p style={{ color: '#55617A', lineHeight: 1.6, fontSize: 14, margin: '0 0 16px' }}>
          Buka bot Telegram Nusainvite, kirim <code>/masuk</code>, lalu tempel kode 8 huruf yang dikirim bot.
        </p>

        {galat ? (
          <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 12px', borderRadius: 10, fontSize: 14, margin: '0 0 14px' }}>
            {galat}
          </p>
        ) : null}

        <form action="/api/auth/kode" method="post" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label htmlFor="kode" style={{ fontSize: 12, color: '#55617A', letterSpacing: '.06em' }}>KODE MASUK</label>
          <input
            id="kode"
            name="kode"
            defaultValue={kode}
            placeholder="ABCD-EFGH"
            autoComplete="one-time-code"
            autoCapitalize="characters"
            spellCheck={false}
            maxLength={12}
            required
            style={{
              fontSize: 20, letterSpacing: '.18em', textTransform: 'uppercase', textAlign: 'center',
              padding: '12px 10px', borderRadius: 12, border: '1.5px solid #C9D0E0', color: '#14233B', background: '#F6F7FB',
            }}
          />
          <button
            type="submit"
            style={{ background: '#F2A93B', color: '#14233B', border: 0, borderRadius: 12, padding: '13px 16px', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}
          >
            Masuk
          </button>
        </form>

        <p style={{ fontSize: 12, color: '#55617A', marginTop: 14, lineHeight: 1.5 }}>
          Kode berlaku 15 menit dan hanya bisa dipakai sekali. Kalau sudah lewat, kirim <code>/masuk</code> lagi di bot.
        </p>
      </div>
    </main>
  );
}
