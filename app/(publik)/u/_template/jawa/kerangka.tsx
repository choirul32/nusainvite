'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DataSampul } from '../popup-jawa/tipe';
import { efek, jedaKonteks } from '../popup-jawa/bunyi';
import Pintu from './pintu';

/* Akar halaman: tirai janur, musik, dan pemicu gerak. Kelas pr-tampak ditambahkan lewat classList
   saat bagian terlihat, supaya render ulang React tidak menimpanya. */

type Props = { sampul: DataSampul; musik: string | null; children: ReactNode };

export default function Kerangka({ sampul, musik, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const [terkunci, setTerkunci] = useState(true);
  const [nyala, setNyala] = useState(false);

  useEffect(() => {
    if (terkunci) return;
    const io = new IntersectionObserver((daftar) => {
      for (const e of daftar) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('pr-tampak');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -30% 0px' });
    akar.current?.querySelectorAll('.pr-bagian').forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [terkunci]);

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

  const suara = (hidup: boolean) => {
    efek.aktif = hidup;
    setNyala(hidup);
    const a = audio.current;
    if (!a) return;
    if (hidup) a.play().catch(() => { /* peramban menolak; tombol suara tetap bisa dicoba lagi */ });
    else a.pause();
  };

  return (
    <div className={`pr-akar${terkunci ? ' pr-terkunci' : ''}`} ref={akar}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
      <Pintu d={sampul} onBuka={() => { window.scrollTo(0, 0); suara(true); }} onLepas={() => setTerkunci(false)} />
      <div inert={terkunci}>{children}</div>
      {terkunci ? null : (
        <button className="pr-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={() => suara(!nyala)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
            <path d={nyala ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16.5 9.5l5 5M21.5 9.5l-5 5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
