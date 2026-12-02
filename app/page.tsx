export default function Beranda() {
  return (
    <main style={{ maxWidth: 680, margin: '0 auto', padding: '48px 20px' }}>
      <p style={{ letterSpacing: '0.08em', fontSize: 12, color: '#55617A' }}>M0 · FONDASI</p>
      <h1 style={{ fontSize: 32, margin: '8px 0 12px' }}>Undangan Boarding Pass</h1>
      <p style={{ color: '#55617A', lineHeight: 1.6 }}>
        Halaman ini belum untuk tamu. Rencana kerja ada di <code>checklist.md</code>, arsitektur di
        <code> docs/tech/README.md</code>.
      </p>
      <ul style={{ color: '#55617A', lineHeight: 1.9 }}>
        <li><a href="/api/health">/api/health</a> — cek layanan</li>
        <li><code>/u/[token]</code> — halaman tamu (M2)</li>
        <li><code>/app</code> — Mini App (M3)</li>
      </ul>
    </main>
  );
}
