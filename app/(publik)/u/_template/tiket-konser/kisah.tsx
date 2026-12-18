'use client';

import { useRef, useState } from 'react';
import { bunyiFlash } from './bunyi';
import { kurangiGerak } from './pakai-efek';

/* Kisah sebagai tur (timeline) + galeri jumbotron dengan kilatan flash kamera dan pratinjau layar penuh. */

export type Babak = { tahun: string; label: string; judul: string; teks: string };
export type FotoGaleri = { src: string; cap: string };

export default function Kisah({ babak, galeri }: { babak: Babak[]; galeri: FotoGaleri[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [kilat, setKilat] = useState(0);
  const [lb, setLb] = useState<FotoGaleri | null>(null);

  const ke = (i: number) => {
    const n = (i + galeri.length) % galeri.length;
    track.current?.scrollTo({ left: n * track.current.clientWidth, behavior: kurangiGerak() ? 'auto' : 'smooth' });
  };
  const geser = () => {
    const t = track.current;
    if (!t) return;
    const i = Math.round(t.scrollLeft / t.clientWidth);
    if (i < 0 || i >= galeri.length || i === idx) return;
    setIdx(i);
    if (kurangiGerak()) return;
    setKilat((k) => k + 1);
    bunyiFlash();
  };

  return (
    <section className="tk-ticket-sheet tk-reveal" id="tk-sec-kisah">
      <div className="tk-sec-pad">
        {babak.length > 0 ? (
          <>
            <div className="tk-sec-kicker">Tour Dates · Discography of Us</div>
            <h3 className="tk-sec-heading">Perjalanan Tur Cinta</h3>
            <p className="tk-sec-desc">{babak.length} babak perjalanan yang membawa kami hingga ke panggung pelaminan hari ini.</p>
            <div className="tk-timeline">
              {babak.map((b, i) => {
                const akhir = i === babak.length - 1;
                return (
                  <div className={`tk-tl-node${akhir ? ' tk-finale' : ''}`} key={`${b.judul}-${i}`}>
                    {akhir ? <span className="tk-tl-stamp" aria-hidden="true">Sold Out</span> : null}
                    <div className="tk-tl-year"><b>{b.tahun}</b><span>{b.label}</span></div>
                    <div className="tk-tl-title">{b.judul}</div>
                    {b.teks ? <div className="tk-tl-text">{b.teks}</div> : null}
                  </div>
                );
              })}
            </div>
          </>
        ) : null}

        {galeri.length > 0 ? (
          <div style={babak.length > 0 ? { marginTop: 22 } : undefined}>
            <div className="tk-sec-kicker">Backstage &amp; Soundcheck</div>
            <h4 className="tk-sec-heading" style={{ fontSize: 24 }}>Galeri Momen</h4>
            <div className="tk-jumbotron">
              <div className="tk-jumbo-screen">
                <div className="tk-jumbo-track" ref={track} tabIndex={0} aria-label="Galeri foto, geser ke samping" onScroll={geser}>
                  {galeri.map((f) => (
                    <figure className="tk-jumbo-slide" key={f.src} onClick={() => setLb(f)}>
                      <img src={f.src} alt={f.cap} loading="lazy" width={1200} height={791} />
                    </figure>
                  ))}
                </div>
                <div key={kilat} className={`tk-jumbo-flash${kilat ? ' tk-go' : ''}`} aria-hidden="true" />
                <div className="tk-jumbo-led" aria-live="polite">
                  <span className="tk-jumbo-live">{galeri[idx]?.cap}</span>
                  <span>{idx + 1}/{galeri.length}</span>
                </div>
              </div>
              {galeri.length > 1 ? (
                <div className="tk-jumbo-ctrl">
                  <button className="tk-jumbo-btn" type="button" aria-label="Foto sebelumnya" onClick={() => ke(idx - 1)}>&#8249;</button>
                  <div className="tk-jumbo-dots">
                    {galeri.map((f, i) => (
                      <button key={f.src} type="button" aria-label={`Foto ${i + 1}`} className={i === idx ? 'tk-on' : undefined} onClick={() => ke(i)} />
                    ))}
                  </div>
                  <button className="tk-jumbo-btn" type="button" aria-label="Foto berikutnya" onClick={() => ke(idx + 1)}>&#8250;</button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <div className={`tk-lightbox${lb ? ' tk-open' : ''}`} onClick={() => setLb(null)}>
        <div className="tk-lightbox-card" onClick={(e) => e.stopPropagation()}>
          {lb ? <img src={lb.src} alt={lb.cap} /> : null}
          <p style={{ margin: '12px 0', fontWeight: 700, fontSize: 14 }}>{lb?.cap}</p>
          <button className="tk-btn-mini" type="button" onClick={() => setLb(null)}>Tutup Pratinjau</button>
        </div>
      </div>
    </section>
  );
}
