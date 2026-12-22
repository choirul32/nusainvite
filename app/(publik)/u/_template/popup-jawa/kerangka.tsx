'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Sampul from './sampul';
import Diorama from './diorama';
import Sprite from './sprite';
import type { DataJudul, DataSampul } from './tipe';
import { efek, gamelan, jedaKonteks, suaraKertas } from './bunyi';
import { getar, kurangiGerak, skalaWaktu } from './gerak';

/* Kerangka halaman: akar bergaya, amplop pembuka, diorama, tombol suara, dan pengamat yang membuka
   tiap lembar seperti halaman pop-up saat digulir. Kelas keadaan di akar (pj-terkunci) dan di lembar
   (pj-terbuka) diubah lewat classList, bukan prop, supaya render ulang React tidak menimpanya.
   Suara: <audio> dari tautan musik undangan bila ada; bila tidak, gamelan sintesis. Suara baru
   mulai setelah amplop dibuka (gestur tamu). */

type Props = {
  sampul: DataSampul;
  judul: DataJudul;
  /** id lembar pertama, tujuan tombol "Gulir untuk membuka halaman". */
  tujuan: string;
  musik: string | null;
  ariaUtama: string;
  children: ReactNode;
};

export default function Kerangka({ sampul, judul, tujuan, musik, ariaUtama, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const gulir = useRef<HTMLAnchorElement>(null);
  const lanjut = useRef(false);
  const [buka, setBuka] = useState(false);
  const [tampilTombol, setTampilTombol] = useState(false);
  const [nyala, setNyala] = useState(false);

  /* Lembar terbuka saat masuk layar (sekali). */
  useEffect(() => {
    const lembar = [...(akar.current?.querySelectorAll<HTMLElement>('.pj-lipat') ?? [])];
    if (typeof IntersectionObserver === 'undefined') { lembar.forEach((l) => l.classList.add('pj-terbuka')); return; }
    const io = new IntersectionObserver((daftar) => {
      for (const e of daftar) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('pj-terbuka');
        suaraKertas();
        io.unobserve(e.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -12% 0px' });
    lembar.forEach((l) => io.observe(l));
    return () => io.disconnect();
  }, []);

  /* Tab disembunyikan: suara berhenti, lanjut saat kembali bila tadinya menyala. */
  useEffect(() => {
    const saatUbah = () => {
      const a = audio.current;
      if (document.hidden) {
        jedaKonteks(true);
        if (a && !a.paused) { a.pause(); lanjut.current = true; }
      } else {
        jedaKonteks(false);
        if (a && lanjut.current) { lanjut.current = false; a.play().catch(() => setNyala(false)); }
      }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, []);

  const mulaiSuara = useCallback(() => {
    efek.aktif = true;
    const a = audio.current;
    if (musik && a) {
      a.play().then(() => setNyala(true)).catch(() => setNyala(false));
    } else {
      gamelan(true);
      setNyala(true);
    }
  }, [musik]);

  const hentikanSuara = () => {
    efek.aktif = false;
    if (musik) audio.current?.pause(); else gamelan(false);
    setNyala(false);
  };

  const saatSelesai = () => {
    akar.current?.classList.remove('pj-terkunci');
    window.scrollTo(0, 0);
    setBuka(true);
    setTampilTombol(true);
    mulaiSuara();
    [0, 200, 400, 600].forEach((d) => setTimeout(suaraKertas, d * skalaWaktu() + 150));
    getar([12, 60, 12]);
  };

  const keLembarPertama = () => {
    document.getElementById(tujuan)?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div className="pj-akar pj-terkunci" ref={akar}>
      <Sprite inisial={sampul.inisial} />
      <div className="pj-latar" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/popup-jawa/l1-langit.webp" alt="" />
      </div>
      {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}
      <Sampul
        d={sampul} onBuka={() => { window.scrollTo(0, 0); }} onSelesai={saatSelesai}
        onLepas={() => gulir.current?.focus({ preventScroll: true })}
      />
      <Diorama d={judul} buka={buka} tujuan={tujuan} onGulir={keLembarPertama} ref={gulir} />
      <main aria-label={ariaUtama}>{children}</main>
      <footer>
        Undangan digital oleh Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
      </footer>
      <button
        className={`pj-musik${tampilTombol ? ' pj-tampil' : ''}`} type="button" aria-pressed={nyala}
        aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={nyala ? hentikanSuara : mulaiSuara}
      >
        <svg className="pj-ikon-bunyi" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" /><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
        <svg className="pj-ikon-bisu" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" /><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}
