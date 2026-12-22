'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { gamelan } from './gamelan';

/* Kerangka Pagelaran Wayang: akar bergaya, gerbang "Nyalakan blencong", dan tombol suara.
   Sebelum gerbang dibuka, akar dikunci setinggi layar (pw-mati) dan isinya inert. Suara: <audio>
   dari tautan musik undangan bila ada; bila tidak, gamelan slendro sintetis. Suara baru mulai
   setelah tamu mengetuk tombol gerbang. */

type Props = { tamu: string; musik: string | null; ariaUtama: string; children: ReactNode };

export default function Kerangka({ tamu, musik, ariaUtama, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const [buka, setBuka] = useState(false);
  const [nyala, setNyala] = useState(false);

  /* Tab disembunyikan: suara berhenti, lanjut saat kembali bila tadinya menyala. */
  useEffect(() => {
    const saatUbah = () => {
      if (document.hidden && nyala) {
        lanjut.current = true;
        if (musik) audio.current?.pause(); else gamelan(false);
      } else if (!document.hidden && lanjut.current) {
        lanjut.current = false;
        if (musik) audio.current?.play().catch(() => setNyala(false)); else gamelan(true);
      }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, [musik, nyala]);

  const mulaiSuara = useCallback(() => {
    if (musik && audio.current) audio.current.play().then(() => setNyala(true)).catch(() => setNyala(false));
    else setNyala(gamelan(true));
  }, [musik]);

  const hentikanSuara = () => {
    if (musik) audio.current?.pause(); else gamelan(false);
    setNyala(false);
  };

  const nyalakan = () => {
    akar.current?.classList.remove('pw-mati');
    window.scrollTo(0, 0);
    setBuka(true);
    window.dispatchEvent(new Event('resize'));
    mulaiSuara();
    document.getElementById('pw-langsung')?.focus({ preventScroll: true });
  };

  return (
    <div className="pw-akar pw-mati" ref={akar}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}
      <section className={`pw-gerbang${buka ? ' pw-murub' : ''}`} aria-label="Pembuka" inert={buka}>
        <svg viewBox="0 0 400 640" aria-hidden="true"><use href="#pw-gunungan" /></svg>
        <p>Katur dhumateng</p>
        <h2>{tamu}</h2>
        <p>Pagelaran akan segera dimulai.</p>
        <button className="pw-tbl" type="button" onClick={nyalakan}>Nyalakan blencong</button>
      </section>
      <main className="pw-isi" aria-label={ariaUtama} inert={!buka}>{children}</main>
      <button
        className={`pw-swara${buka ? ' pw-tampil' : ''}`} type="button" aria-pressed={nyala}
        aria-label={nyala ? 'Bisukan gamelan' : 'Nyalakan gamelan'} onClick={nyala ? hentikanSuara : mulaiSuara}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 9v6h4l5 4V5L8 9z" />
          {nyala ? <path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11" /> : <path d="M17 9.5l5 5M22 9.5l-5 5" />}
        </svg>
      </button>
    </div>
  );
}
