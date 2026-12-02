import './dashboard.css';

/* Kerangka saat data acara masih dimuat (navigasi antar tab). */
export default function LoadingMiniApp() {
  return (
    <main className="nx-wrap" aria-busy="true">
      <div className="nx-head">
        <div className="nx-eyebrow">NUSAINVITE · BOARDING PASS</div>
        <div className="nx-title">Memuat dashboard…</div>
        <div className="nx-sub">Mengambil angka RSVP dan daftar tamu</div>
      </div>
      <div className="nx-hero">
        <div>
          <div className="nx-hero-label">TAMU DIUNDANG</div>
          <div className="nx-hero-num" style={{ color: '#d8d4c8' }}>—</div>
          <div className="nx-progress"><span style={{ width: '35%' }} /></div>
        </div>
      </div>
      <div className="nx-tiles">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="nx-tile">
            <div className="nx-tile-label" style={{ color: '#c9c4b6' }}>MEMUAT</div>
            <div className="nx-tile-num" style={{ color: '#e2dfd5' }}>—</div>
            <div className="nx-tile-note">sebentar</div>
          </div>
        ))}
      </div>
    </main>
  );
}
