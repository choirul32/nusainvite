import KartuBalik from './balik';

/* Profil mempelai sebagai kartu artis: depan = foto + nama, belakang (dibalik) = orang tua + Instagram. */

export type DataOrang = {
  nama: string;
  peran: string;
  ortu: string;
  ig: string;
  foto: string | null;
  badge: string;
};

export function Headliner({ orang }: { orang: DataOrang[] }) {
  return (
    <section className="tk-ticket-sheet tk-reveal" id="tk-sec-mempelai">
      <div className="tk-sec-pad">
        <div className="tk-sec-kicker">Main Headliners</div>
        <h3 className="tk-sec-heading">Bintang Utama Panggung</h3>
        <p className="tk-sec-desc">Dengan memohon rahmat dan ridho Allah SWT, perkenankan kami memperkenalkan dua insan yang akan melangsungkan pernikahan:</p>

        <div className="tk-headliner-grid">
          {orang.map((o) => (
            <KartuBalik
              key={o.badge}
              tag="article"
              kelas="tk-artist-card"
              sorot
              label={`Kartu artis ${o.nama}: ketuk untuk melihat profil`}
              depan={
                <div className="tk-flip-face tk-artist-front">
                  {o.foto ? <img src={o.foto} alt={o.nama} loading="lazy" width={790} height={1200} /> : <span className="tk-inisial" aria-hidden>{o.nama.trim().charAt(0)}</span>}
                  <span className="tk-front-badge">{o.badge}</span>
                  <div className="tk-front-info">
                    <div className="tk-artist-role">{o.peran}</div>
                    <h4 className="tk-artist-name">{o.nama}</h4>
                    <span className="tk-flip-hint">&#8635; Ketuk untuk profil</span>
                  </div>
                </div>
              }
              belakang={
                <div className="tk-flip-face tk-artist-back">
                  <div className="tk-back-label">ARTIST PROFILE</div>
                  <div className="tk-artist-role">{o.peran}</div>
                  <div className="tk-artist-name">{o.nama}</div>
                  {o.ortu ? <p className="tk-artist-parents">{o.ortu}</p> : null}
                  {o.ig ? (
                    <a className="tk-artist-ig" href={`https://instagram.com/${o.ig.replace(/^@/, '')}`} target="_blank" rel="noreferrer noopener">
                      {o.ig.startsWith('@') ? o.ig : `@${o.ig}`}
                    </a>
                  ) : null}
                  <span className="tk-flip-hint">&#8635; Ketuk untuk kembali</span>
                </div>
              }
            />
          ))}
        </div>
      </div>
    </section>
  );
}
