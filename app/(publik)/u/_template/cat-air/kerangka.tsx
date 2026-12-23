'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { efek, jedaKonteks, siapkanBunyi } from '../popup-jawa/bunyi';
import Pintu from './pintu';

/* Akar halaman: pembuka melukis, musik, dan tombol suara. `langsung` diisi id bagian saat tamu
   kembali dari pengiriman form; pembuka dilewati dan halaman langsung ke bagian itu. */

type Props = { tamu: string; musik: string | null; langsung: 'rsvp' | 'ucapan' | null; children: ReactNode };

export default function Kerangka({ tamu, musik, langsung, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const [terkunci, setTerkunci] = useState(!langsung);
  const [nyala, setNyala] = useState(false);

  useEffect(() => {
    if (langsung) document.getElementById(langsung)?.scrollIntoView();
  }, [langsung]);

  useEffect(() => {
    const saatUbah = () => {
      const a = audio.current;
      jedaKonteks(document.hidden);
      if (!a) return;
      if (document.hidden && !a.paused) { a.pause(); lanjut.current = true; }
      else if (!document.hidden && lanjut.current) { lanjut.current = false; a.play().catch(() => setNyala(false)); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, []);

  const suara = useCallback((hidup: boolean) => {
    if (hidup) siapkanBunyi();
    efek.aktif = hidup;
    setNyala(hidup);
    const a = audio.current;
    if (!a) return;
    if (!hidup) a.pause();
    else if (a.paused) a.play().catch(() => { /* ditolak peramban; dicoba lagi di gestur berikutnya */ });
  }, []);
  const nyalakan = useCallback(() => suara(true), [suara]);
  const lepas = useCallback(() => setTerkunci(false), []);

  return (
    <div className={`ca-akar${terkunci ? ' ca-terkunci' : ''}`} ref={akar}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
      <div inert={terkunci}>{children}</div>
      {terkunci ? <Pintu tamu={tamu} akar={akar} onSentuh={nyalakan} onLepas={lepas} /> : (
        <button className="ca-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={() => suara(!nyala)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
            <path d={nyala ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16.5 9.5l5 5M21.5 9.5l-5 5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
