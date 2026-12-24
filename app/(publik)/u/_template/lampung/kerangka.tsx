'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { DataSampul } from '../popup-jawa/tipe';
import { efek, jedaKonteks } from '../popup-jawa/bunyi';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { Adat } from './adat';
import { hentikanTabuhan, tabuhan } from './bunyi';
import { gayaWaktu, WAKTU, WAKTU_SINGKAT, type Waktu } from './linimasa';
import Tirai from './tirai';
import { KonteksUlang } from './ulang';

/* Akar template Lampung: tirai tapis, urutan pembuka, dan suara. Lagu pasangan mulai diputar tanpa
   bunyi di dalam ketukan tamu, lalu dibunyikan ketika tabuhan mereda (volume tidak bisa diatur di iOS). */

type Props = {
  adat: Adat; sampul: DataSampul; musik: string | null; panggung: ReactNode; children?: ReactNode;
  /** Demo dan pratinjau: jangan pakai versi singkat walau sudah pernah dibuka. */
  selaluPenuh: boolean;
};
type Fase = 'diam' | 'main' | 'selesai';

const kunciLihat = () => `lampung:${location.pathname}`;
function pernahLihat(): boolean {
  try { return localStorage.getItem(kunciLihat()) === '1'; } catch { return false; }
}
function tandaiLihat(): void {
  try { localStorage.setItem(kunciLihat(), '1'); } catch { /* penyimpanan diblokir: pembuka penuh diputar lagi */ }
}

export default function Kerangka({ adat, sampul, musik, panggung, children, selaluPenuh }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const jamPasir = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lanjut = useRef(false);
  const [fase, setFase] = useState<Fase>('diam');
  const [waktu, setWaktu] = useState<Waktu>(WAKTU);
  const [nyala, setNyala] = useState(true);

  const bersihkan = useCallback(() => { jamPasir.current.forEach(clearTimeout); jamPasir.current = []; }, []);
  useEffect(() => () => { bersihkan(); hentikanTabuhan(); }, [bersihkan]);

  /* Pita motif tersulam saat terlihat. classList dipakai supaya render ulang React tidak menimpanya. */
  useEffect(() => {
    if (fase !== 'selesai') return;
    const io = new IntersectionObserver((daftar) => {
      for (const e of daftar) {
        if (!e.isIntersecting) continue;
        e.target.classList.add('lp-tampak');
        io.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    akar.current?.querySelectorAll('.lp-bentang').forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, [fase]);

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

  const bunyikanLagu = () => {
    const a = audio.current;
    if (!a || !efek.aktif) return;
    a.currentTime = 0;
    a.muted = false;
    if (a.paused) a.play().catch(() => setNyala(false));
  };
  const tuntas = () => {
    bersihkan();
    tandaiLihat();
    setFase('selesai');
  };
  const mulai = (singkat: boolean) => {
    const w = singkat ? WAKTU_SINGKAT : WAKTU;
    bersihkan();
    window.scrollTo(0, 0);
    efek.aktif = nyala;
    const a = audio.current;
    if (a && nyala) { a.muted = true; a.play().catch(() => { /* dicoba lagi saat lagu dibunyikan */ }); }
    getar(20);
    if (kurangiGerak()) { bunyikanLagu(); tuntas(); return; }
    tabuhan(w.pesta / 1000, w.puncak / 1000, w.selesai / 1000);
    setWaktu(w);
    setFase('main');
    jamPasir.current = [
      setTimeout(() => getar([30, 40, 60]), w.puncak),
      setTimeout(bunyikanLagu, w.nama),
      setTimeout(tuntas, w.selesai),
    ];
  };
  const lewati = () => { hentikanTabuhan(); bunyikanLagu(); tuntas(); };
  const suara = () => {
    const hidup = !nyala;
    efek.aktif = hidup;
    setNyala(hidup);
    const a = audio.current;
    if (!hidup) { hentikanTabuhan(); a?.pause(); }
    else if (a && fase === 'selesai') { a.muted = false; a.play().catch(() => setNyala(false)); }
  };

  return (
    <div ref={akar} className={`lp-akar ${adat.palet} lp-${fase}`} style={gayaWaktu(waktu) as CSSProperties}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
      <KonteksUlang value={() => mulai(false)}><div inert={fase !== 'selesai'}>{panggung}{children}</div></KonteksUlang>
      {fase === 'selesai' ? null : (
        <section className="lp-pintu" aria-label="Pembuka undangan">
          <Tirai sulam={waktu.sulam} mulai={fase === 'main'} />
          <div className="lp-sapa" inert={fase !== 'diam'}>
            <p>Kepada Yth.</p>
            <strong className={sampul.tamu.length > 22 ? 'lp-panjang' : undefined}>{sampul.tamu}</strong>
            <button type="button" onClick={() => mulai(!selaluPenuh && pernahLihat())}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={adat.siger.src} alt="" width={adat.siger.w} height={adat.siger.h} draggable={false} />
              <span>Ketuk siger untuk membuka undangan</span>
            </button>
            <p>Pernikahan {sampul.nama1} &amp; {sampul.nama2}</p>
          </div>
        </section>
      )}
      <div className="lp-kendali">
        {fase === 'main' ? <button type="button" className="lp-lewati" onClick={lewati}>Lewati</button> : null}
        {fase === 'diam' ? null : (
          <button className="lp-ikon lp-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={suara}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
              <path d={nyala ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16.5 9.5l5 5M21.5 9.5l-5 5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
