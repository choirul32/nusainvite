'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DataSampul } from '../popup-jawa/tipe';
import { efek, jedaKonteks } from '../popup-jawa/bunyi';
import Pintu from './pintu';
import Buket from './buket';
import type { Jenis } from './rangkai';

/* Akar halaman: pembuka, buket kecil yang bertambah tiap bagian terlihat, dan tombol suara.
   Bagian menandai bunganya lewat atribut data-bunga; kelas bk-tampak ditambahkan lewat classList
   supaya render ulang React tidak menimpanya. */

type Props = { sampul: DataSampul; musik: string | null; adaRsvp: boolean; children: ReactNode };

export default function Kerangka({ sampul, musik, adaRsvp, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const [terkunci, setTerkunci] = useState(true);
  const [nyala, setNyala] = useState(false);
  const [ada, setAda] = useState<Jenis[]>(['eukaliptus']);
  const [sembunyi, setSembunyi] = useState(true);

  useEffect(() => {
    if (terkunci) return;
    const bagian = [...(akar.current?.querySelectorAll<HTMLElement>('.bk-bagian') ?? [])];
    const io = new IntersectionObserver((daftar) => {
      for (const e of daftar) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('bk-tampak');
        const j = (e.target as HTMLElement).dataset.bunga as Jenis | undefined;
        if (j) setAda((a) => (a.includes(j) ? a : [...a, j]));
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -25% 0px' });
    bagian.forEach((b) => io.observe(b));

    /* Buket kecil hanya tampil di antara sampul dan RSVP (di sana ada buket besarnya). */
    const cek = () => {
      const batas = document.getElementById('bk-rsvp') ?? document.getElementById('bk-penutup');
      const lewat = batas ? batas.getBoundingClientRect().top < window.innerHeight * 0.85 : false;
      setSembunyi(window.scrollY < window.innerHeight * 0.4 || lewat);
    };
    cek();
    window.addEventListener('scroll', cek, { passive: true });
    return () => { io.disconnect(); window.removeEventListener('scroll', cek); };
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

  const mini = <Buket ada={ada} kelas="bk-buket-mini" />;

  return (
    <div className={`bk-akar${terkunci ? ' bk-terkunci' : ''}`} ref={akar}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
      <Pintu d={sampul} onBuka={() => { window.scrollTo(0, 0); suara(true); }} onLepas={() => setTerkunci(false)} />
      <div inert={terkunci}>{children}</div>
      {terkunci ? null : (
        <>
          {adaRsvp ? (
            <a className="bk-mini" href="#bk-rsvp" hidden={sembunyi} aria-label="Lihat buket dan konfirmasi hadir">{mini}</a>
          ) : <div className="bk-mini" hidden={sembunyi}>{mini}</div>}
          <button className="bk-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={() => suara(!nyala)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
              <path d={nyala ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16.5 9.5l5 5M21.5 9.5l-5 5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
