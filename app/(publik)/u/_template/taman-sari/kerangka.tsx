'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { efek, jedaKonteks } from '../popup-jawa/bunyi';
import { suaraTaman } from './bunyi';
import { GAPURA } from './gapura';
import { kataTerpanjang } from './letak';

/* Akar halaman: gapura pembuka (kamera menembusnya saat ditekan), musik, dan tombol suara.
   Musik undangan dari dasbor diputar bila ada; bila tidak, siter pelog dari Web Audio. */

const LAMA_MASUK = 2700;

export default function Kerangka({ tamu, musik, children }: { tamu: string; musik: string | null; children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const [tahap, setTahap] = useState<'tutup' | 'masuk' | 'lepas'>('tutup');
  const [nyala, setNyala] = useState(false);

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

  useEffect(() => () => suaraTaman(false, false), []);

  useEffect(() => {
    if (tahap !== 'masuk') return;
    const t = setTimeout(() => setTahap('lepas'), LAMA_MASUK);
    return () => clearTimeout(t);
  }, [tahap]);

  const suara = (hidup: boolean) => {
    efek.aktif = hidup;
    setNyala(hidup);
    suaraTaman(hidup, !musik);
    const a = audio.current;
    if (!a) return;
    if (hidup) a.play().catch(() => { /* ditolak peramban; tombol suara bisa dicoba lagi */ });
    else a.pause();
  };
  const masuk = () => { window.scrollTo(0, 0); setTahap('masuk'); suara(true); };
  const tutup = tahap === 'tutup';

  return (
    <div className={`ts-akar${tutup ? ' ts-terkunci' : ''}`}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
      {tahap === 'lepas' ? null : (
        <section className={`ts-gapura${tutup ? '' : ' ts-masuk'}`} aria-label="Gapura masuk" inert={!tutup}>
          <svg viewBox="0 0 400 800" aria-hidden="true" dangerouslySetInnerHTML={{ __html: GAPURA }} />
          <div className="ts-kepada">
            <p>Undangan untuk</p>
            <h2 className={tamu.length > 26 ? 'ts-panjang' : undefined} style={{ ['--kata' as string]: kataTerpanjang(tamu) }}>{tamu}</h2>
          </div>
          <div className="ts-pintu"><button className="ts-tombol ts-gelap" type="button" onClick={masuk}>Masuk ke taman</button></div>
        </section>
      )}
      <div inert={tutup}>{children}</div>
      {tutup ? null : (
        <button className="ts-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={() => suara(!nyala)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9z" />
            <path d={nyala ? 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' : 'M17 9.5l5 5M22 9.5l-5 5'} />
          </svg>
        </button>
      )}
    </div>
  );
}
