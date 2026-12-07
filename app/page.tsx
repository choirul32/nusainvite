import Link from 'next/link';

/* Beranda publik: pintu masuk admin/petugas. Tamu tidak lewat sini —
   mereka membuka tautan pribadi /{slug}/to/{token} yang dikirim klien. */
export default function Beranda() {
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT || 'NusaInviteBot';
  return (
    <main style={{ minHeight: '100vh', background: '#14233B', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
      <div style={{ maxWidth: 560, width: '100%' }}>
        <div style={{ fontSize: 11, letterSpacing: '.18em', color: '#F2A93B' }}>NUSAINVITE · LOVE AIRLINES</div>
        <h1 style={{ fontSize: 40, lineHeight: 1.1, margin: '14px 0 14px' }}>
          Undangan yang terasa<br />
          <span style={{ color: '#F2A93B' }}>seperti naik pesawat.</span>
        </h1>
        <p style={{ color: '#C9D0E0', lineHeight: 1.7, fontSize: 16 }}>
          Satu boarding pass pribadi untuk setiap tamu, RSVP per sesi, dan check-in QR di hari-H.
          Pengelola menjalankan semuanya dari bot Telegram.
        </p>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
          <Link
            href="/masuk"
            style={{ background: '#F2A93B', color: '#14233B', textDecoration: 'none', fontWeight: 700, padding: '13px 20px', borderRadius: 12 }}
          >
            Masuk pengelola
          </Link>
          <Link
            href="/template"
            style={{ border: '1.5px solid #3A4A66', color: '#fff', textDecoration: 'none', padding: '12px 20px', borderRadius: 12 }}
          >
            Lihat paket &amp; contoh
          </Link>
          <a
            href={`https://t.me/${bot}`}
            style={{ border: '1.5px solid #3A4A66', color: '#fff', textDecoration: 'none', padding: '12px 20px', borderRadius: 12 }}
          >
            Buka bot Telegram
          </a>
        </div>

        <p style={{ color: '#8B98B0', fontSize: 13, marginTop: 26, lineHeight: 1.6 }}>
          Tamu tidak perlu masuk: buka tautan undangan yang dikirim tuan rumah acara. Punya kode masuk?{' '}
          <Link href="/masuk" style={{ color: '#F2A93B' }}>Tempel di halaman masuk</Link>.
        </p>
      </div>
    </main>
  );
}
