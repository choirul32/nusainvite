'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import Sampul, { type DataSampul } from './sampul';
import EfekGlobal, { mintaGyro } from './efek-global';
import { SuratKonteks, type Surat } from './konteks';
import { useDiam, useReveal } from './pakai-efek';
import { efek } from './bunyi';
import { Ikon } from './umum';
import { bagikanUndangan } from './bagikan';

/* Kerangka halaman: akar bergaya, lapisan efek, sampul, tombol melayang, musik <audio>, toast.
   Kelas keadaan di akar (sc-terkunci/sc-terbuka/sc-js/sc-hemat) diubah lewat classList, bukan prop,
   supaya render ulang React tidak menimpanya. Bagian isi (server component) masuk sebagai children. */

type Props = {
  sampul: DataSampul;
  musik: string | null;
  simbol: ReactNode;
  judulBagikan: string;
  children: ReactNode;
};

export default function Kerangka({ sampul, musik, simbol, judulBagikan, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const timerToast = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [terbuka, setTerbuka] = useState(false);
  const [musikMain, setMusikMain] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useReveal(akar, terbuka);
  useDiam(akar);

  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    el.classList.add('sc-js');
    /* Tekstur serat: SVG feTurbulence dirender sekali jadi PNG supaya tidak dihitung ulang tiap repaint kertas. */
    try {
      const src = getComputedStyle(el).getPropertyValue('--serat').trim().replace(/^url\(["']?|["']?\)$/g, '');
      if (src.startsWith('data:image/svg')) {
        const img = new Image();
        img.onload = () => {
          try {
            const c = document.createElement('canvas');
            c.width = 220; c.height = 220;
            c.getContext('2d')?.drawImage(img, 0, 0);
            el.style.setProperty('--serat', `url(${c.toDataURL('image/png')})`);
          } catch { /* tetap pakai SVG */ }
        };
        img.src = src;
      }
    } catch { /* tetap pakai SVG */ }
    return () => clearTimeout(timerToast.current);
  }, []);

  /* Musik berhenti saat tab disembunyikan. */
  useEffect(() => {
    const saatUbah = () => {
      const a = audio.current;
      if (document.hidden && a && !a.paused) { a.pause(); setMusikMain(false); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, []);

  const tampilToast = useCallback((teks: string) => {
    setToast(teks);
    clearTimeout(timerToast.current);
    timerToast.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const mulaiMusik = () => {
    const a = audio.current;
    if (!a || !a.paused || !efek.aktif) return;
    a.play().then(() => setMusikMain(true)).catch(() => { /* diblokir peramban: tamu bisa menekan segel musik */ });
  };

  const ketukMusik = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) {
      efek.aktif = true;
      a.play().then(() => setMusikMain(true)).catch(() => setMusikMain(false));
    } else {
      a.pause();
      efek.aktif = false;
      setMusikMain(false);
    }
  };

  const nilai = useMemo<Surat>(() => ({ terbuka, toast: tampilToast }), [terbuka, tampilToast]);

  const saatBuka = () => {
    mintaGyro();
    window.scrollTo(0, 0);
  };
  const saatSelesai = () => {
    akar.current?.classList.remove('sc-terkunci');
    akar.current?.classList.add('sc-terbuka');
    setTerbuka(true);
    mulaiMusik();
  };

  return (
    <SuratKonteks.Provider value={nilai}>
      <div className="sc-akar sc-terkunci" ref={akar}>
        {simbol}
        {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}
        <EfekGlobal terbuka={terbuka} />
        <Sampul d={sampul} onBuka={saatBuka} onSelesai={saatSelesai} />

        <div className="sc-alat">
          <button className="sc-bulat" type="button" aria-label="Bagikan undangan" onClick={() => bagikanUndangan(judulBagikan, tampilToast)}>
            <Ikon id="bagi" />
          </button>
        </div>
        {musik ? (
          <button
            className={`sc-musik${musikMain ? ' sc-main' : ''}`} type="button" aria-label="Putar atau jeda musik"
            aria-pressed={musikMain} onClick={ketukMusik}
          >
            <span className="sc-gelombang" aria-hidden="true" />
            <svg className="sc-segel-btn" viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-segel" /></svg>
            <Ikon id={musikMain ? 'jeda' : 'not'} />
          </button>
        ) : null}

        <main className="sc-bundel" id="sc-surat">
          <div className="sc-bundel-dalam">{children}</div>
        </main>

        <footer className="sc-kaki-halaman">
          Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
        </footer>
        {toast ? <div className="sc-toast" role="status">{toast}</div> : null}
      </div>
    </SuratKonteks.Provider>
  );
}
