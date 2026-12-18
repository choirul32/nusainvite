import { Hitung, PanggungHero } from './tiket-klien';

/* Hero tiket konser: poster nama pasangan, panggung, rincian tiket, papan LED hitung mundur. */

export type DataTiket = {
  nama1: string;
  nama2: string;
  tur: string;
  kutipan: string;
  foto: string | null;
  tanggal: string;
  gate: string;
  seksi: string;
  kursi: string;
  /** Sesi terdekat yang belum lewat; null bila semua sudah lewat (papan hitung mundur disembunyikan). */
  target: string | null;
  sekarangIso: string;
};

export function Tiket({ d }: { d: DataTiket }) {
  const sel = [
    ['Tanggal', d.tanggal], ['Gate Open', d.gate], ['Section', d.seksi], ['Seat', d.kursi],
  ];
  return (
    <section className="tk-ticket-sheet tk-hero-sheet tk-reveal" id="tk-sec-tiket">
      <div className="tk-hero-poster">
        <div className="tk-hero-badges">
          <span className="tk-badge-vip">VIP FRONT ROW</span>
          <span className="tk-badge-serial">{d.tur}</span>
        </div>
        <div className="tk-hero-tour-subtitle">World Tour of Two Hearts</div>
        <h2 className="tk-hero-title">{d.nama1}<span className="tk-amp">&amp;</span>{d.nama2}</h2>
        <p className="tk-hero-tagline">{d.kutipan}</p>
      </div>

      <PanggungHero foto={d.foto} />

      <div className="tk-ticket-meta-grid">
        {sel.map(([k, v]) => (
          <div className="tk-meta-cell" key={k}><div className="tk-meta-k">{k}</div><div className="tk-meta-v">{v}</div></div>
        ))}
      </div>

      {d.target ? (
        <>
          <div className="tk-perforation"><div className="tk-perforation-line" /></div>
          <Hitung target={d.target} sekarangIso={d.sekarangIso} />
        </>
      ) : null}
    </section>
  );
}
