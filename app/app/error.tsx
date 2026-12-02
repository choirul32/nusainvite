'use client';

import './dashboard.css';

/* Kalau render dashboard gagal (mis. database terputus), tampilkan pesan yang bisa ditindaklanjuti. */
export default function ErrorMiniApp({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="nx-wrap">
      <div className="nx-head">
        <div className="nx-eyebrow">NUSAINVITE · GANGGUAN</div>
        <div className="nx-title">Dashboard gagal dimuat</div>
        <div className="nx-sub">Data acara tidak bisa diambil saat ini.</div>
      </div>
      <div className="nx-card">
        <p className="nx-field-help" style={{ fontSize: 12 }}>
          Coba muat ulang. Kalau tetap gagal, cek koneksi database di server, lalu hubungi kami.
        </p>
        {error.digest && <p className="nx-field-help">Kode kejadian: <span className="nx-code">{error.digest}</span></p>}
        <button className="nx-btn nx-btn-block" type="button" onClick={reset} style={{ marginTop: 10 }}>Coba lagi</button>
      </div>
    </main>
  );
}
