'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { efek, jedaKonteks, siapkanBunyi } from '../popup-jawa/bunyi';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { hentikan } from './bunyi';

/* Akar bersama template seri adat: fase pembuka, lagu, tombol bisu, tombol Lewati, dan penanda bagian
   yang terlihat. Tiap template hanya menyediakan `pintu` (gestur pembuka) dan `panggung` (sampul).

   Fase: diam (menunggu gestur) -> main (animasi pembuka) -> selesai (isi bisa digulir). */

export type Fase = 'diam' | 'main' | 'selesai';
/** Milidetik sejak gestur berhasil: lagu mulai terdengar dan pembuka tuntas. */
export type Waktu = { lagu: number; tuntas: number };

type Nilai = { fase: Fase; singkat: boolean; mulai: () => void; ulang: () => void };
const Konteks = createContext<Nilai>({ fase: 'selesai', singkat: false, mulai: () => {}, ulang: () => {} });
export const usePembuka = () => useContext(Konteks);

type Props = {
  /** Kelas tema template, mis. "pg-akar". */
  kelas: string;
  musik: string | null;
  waktu: Waktu;
  waktuSingkat: Waktu;
  /** Demo dan pratinjau: jangan pakai versi singkat walau sudah pernah dibuka. */
  selaluPenuh: boolean;
  gaya?: CSSProperties;
  pintu: ReactNode;
  /** Pembuka memakai <main>. Pasang bila <main> isi disembunyikan (display: none) selama pembuka. */
  pintuUtama?: boolean;
  panggung: ReactNode;
  children: ReactNode;
};

const kunciLihat = () => `adat:${location.pathname}`;
function pernahLihat(): boolean {
  try { return localStorage.getItem(kunciLihat()) === '1'; } catch { return false; }
}
function tandaiLihat(): void {
  try { localStorage.setItem(kunciLihat(), '1'); } catch { /* penyimpanan diblokir: pembuka penuh diputar lagi */ }
}

export default function Akar({ kelas, musik, waktu, waktuSingkat, selaluPenuh, gaya, pintu, pintuUtama, panggung, children }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const jamPasir = useRef<ReturnType<typeof setTimeout>[]>([]);
  /* Lagu: `terbuka` = peramban sudah mengizinkan suara, `terdengar` = sudah waktunya tidak dibisukan. */
  const lagu = useRef({ terbuka: false, terdengar: false, lanjut: false });
  const [fase, setFase] = useState<Fase>('diam');
  const [singkat, setSingkat] = useState(false);
  const [nyala, setNyala] = useState(true);

  const bersihkan = useCallback(() => { jamPasir.current.forEach(clearTimeout); jamPasir.current = []; }, []);
  useEffect(() => { efek.aktif = true; return () => { bersihkan(); hentikan(); }; }, [bersihkan]);

  /** Dipanggil dari dalam sentuhan tamu. Lagu diputar tanpa bunyi dulu (volume tidak bisa diatur di iOS). */
  const pancing = useCallback(() => {
    siapkanBunyi();
    const a = audio.current;
    if (!a || lagu.current.terbuka || !efek.aktif) return;
    lagu.current.terbuka = true;
    a.muted = !lagu.current.terdengar;
    a.play().catch(() => { lagu.current.terbuka = false; });
  }, []);

  useEffect(() => {
    if (fase === 'selesai' && lagu.current.terbuka) return;
    const saat = () => pancing();
    for (const e of ['pointerup', 'touchend', 'click', 'keydown'] as const) document.addEventListener(e, saat, { passive: true });
    return () => { for (const e of ['pointerup', 'touchend', 'click', 'keydown'] as const) document.removeEventListener(e, saat); };
  }, [fase, pancing]);

  useEffect(() => {
    const saatUbah = () => {
      const a = audio.current;
      jedaKonteks(document.hidden);
      if (!a) return;
      if (document.hidden && !a.paused) { a.pause(); lagu.current.lanjut = true; }
      else if (!document.hidden && lagu.current.lanjut) { lagu.current.lanjut = false; a.play().catch(() => setNyala(false)); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, []);

  /* Bagian yang terlihat: `ad-tampak` sekali (gerak masuk), `ad-hidup` selama di layar (gerak berulang).
     classList dipakai supaya render ulang React tidak menimpanya. */
  useEffect(() => {
    const semua = akar.current?.querySelectorAll('.ad-bagian, .ad-panggung');
    if (!semua || !akar.current || fase === 'diam') return;
    const hidup = new IntersectionObserver((d) => d.forEach((e) => e.target.classList.toggle('ad-hidup', e.isIntersecting)), { rootMargin: '12% 0px' });
    const tampak = new IntersectionObserver((d) => {
      for (const e of d) if (e.isIntersecting) { e.target.classList.add('ad-tampak'); tampak.unobserve(e.target); }
    }, { rootMargin: '0px 0px -22% 0px' });
    semua.forEach((b) => hidup.observe(b));
    /* .ad-muncul = butir panjang di dalam bagian (momen kisah) yang muncul sendiri-sendiri. */
    if (fase === 'selesai') akar.current.querySelectorAll('.ad-bagian, .ad-muncul').forEach((b) => tampak.observe(b));
    return () => { hidup.disconnect(); tampak.disconnect(); };
  }, [fase]);

  const bunyikanLagu = useCallback(() => {
    lagu.current.terdengar = true;
    const a = audio.current;
    if (!a || !efek.aktif || !lagu.current.terbuka) return;
    a.currentTime = 0;
    a.muted = false;
    if (a.paused) a.play().catch(() => setNyala(false));
  }, []);

  const tuntas = useCallback(() => { bersihkan(); tandaiLihat(); setFase('selesai'); }, [bersihkan]);

  const jalankan = useCallback((pendek: boolean) => {
    bersihkan();
    window.scrollTo(0, 0);
    getar(20);
    setSingkat(pendek);
    if (kurangiGerak()) { bunyikanLagu(); tuntas(); return; }
    const w = pendek ? waktuSingkat : waktu;
    setFase('main');
    jamPasir.current = [setTimeout(bunyikanLagu, w.lagu), setTimeout(tuntas, w.tuntas)];
  }, [bersihkan, bunyikanLagu, tuntas, waktu, waktuSingkat]);

  const mulai = useCallback(() => jalankan(!selaluPenuh && pernahLihat()), [jalankan, selaluPenuh]);
  const ulang = useCallback(() => { hentikan(); bersihkan(); window.scrollTo(0, 0); setSingkat(false); setFase('diam'); }, [bersihkan]);
  const nilai = useMemo(() => ({ fase, singkat, mulai, ulang }), [fase, singkat, mulai, ulang]);

  const suara = () => {
    const hidup = !nyala;
    efek.aktif = hidup;
    setNyala(hidup);
    const a = audio.current;
    if (!hidup) { hentikan(); a?.pause(); return; }
    lagu.current.terbuka = true;
    if (a && fase !== 'diam') { a.muted = !lagu.current.terdengar; a.play().catch(() => setNyala(false)); }
  };

  const Pintu = pintuUtama ? 'main' : 'section';
  return (
    <Konteks.Provider value={nilai}>
      <div ref={akar} className={`ad-akar ${kelas} ad-${fase}${singkat ? ' ad-singkat' : ''}`} style={gaya}>
        {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
        <div className="ad-isi" inert={fase !== 'selesai'}>{panggung}{children}</div>
        {fase === 'selesai' ? null : <Pintu className="ad-pintu" aria-label="Pembuka undangan">{pintu}</Pintu>}
        <div className="ad-kendali">
          {fase === 'main' ? <button type="button" className="ad-lewati" onClick={() => { hentikan(); bunyikanLagu(); tuntas(); }}>Lewati</button> : null}
          <button className="ad-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={suara}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9v6h4l5 4V5L8 9H4Z" fill="currentColor" />
              <path d={nyala ? 'M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12' : 'M16.5 9.5l5 5M21.5 9.5l-5 5'} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </Konteks.Provider>
  );
}

/** Tombol di penutup: mengulang pembuka dari awal. */
export function TombolUlang({ children = 'Putar lagi pembukanya' }: { children?: ReactNode }) {
  const { ulang } = usePembuka();
  return <button className="ad-tombol" type="button" onClick={ulang}>{children}</button>;
}
