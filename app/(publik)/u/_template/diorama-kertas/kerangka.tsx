'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { aktifkanBunyi, desir, kotakMusik } from './bunyi';
import type { DataLorong } from './isi-adegan';
import { tabur } from './kelopak';
import { KonteksDiorama } from './konteks';
import Lorong from './lorong';
import { Ikon } from './umum';

/* Kerangka Diorama Kertas: lorong pembuka, tombol musik, toast, paralaks saat menggulir, dan
   pemunculan kartu. Selama lorong tampil, akar dikunci setinggi layar (dk-mati) dan isinya inert.
   Musik dari dasbor; bila kosong, kotak musik sintesis. */

type Fase = 'lorong' | 'keluar' | 'halaman';
type Props = { d: DataLorong; pasangan: string; musik: string | null; children: ReactNode };

export default function Kerangka({ d, pasangan, musik, children }: Props) {
  const isi = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [fase, setFase] = useState<Fase>('lorong');
  const [ulang, setUlang] = useState(false);
  const [nyala, setNyala] = useState(false);
  const [pesan, setPesan] = useState<{ teks: string; n: number } | null>(null);

  const toast = useCallback((teks: string) => setPesan((p) => ({ teks, n: (p?.n ?? 0) + 1 })), []);
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  const nyalakan = useCallback(() => {
    const ok = aktifkanBunyi(true);
    if (musik && audio.current) audio.current.play().then(() => setNyala(true)).catch(() => setNyala(false));
    else { kotakMusik(true); setNyala(ok); }
  }, [musik]);
  const matikan = useCallback(() => {
    if (musik) audio.current?.pause(); else kotakMusik(false);
    aktifkanBunyi(false);
    setNyala(false);
  }, [musik]);

  /* Musik mulai sekali pada interaksi pertama; sesudah itu hanya mengikuti tombolnya. */
  const pernah = useRef(false);
  const mulaiSuara = useCallback(() => {
    if (pernah.current) return;
    pernah.current = true;
    nyalakan();
  }, [nyalakan]);

  /* Tab disembunyikan: suara berhenti, lanjut saat kembali bila tadinya menyala. */
  const lanjut = useRef(false);
  useEffect(() => {
    const saatUbah = () => {
      if (document.hidden && nyala) { lanjut.current = true; matikan(); }
      else if (!document.hidden && lanjut.current) { lanjut.current = false; nyalakan(); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, [nyala, nyalakan, matikan]);
  useEffect(() => () => { kotakMusik(false); aktifkanBunyi(false); }, []);

  const masuk = useCallback(() => {
    window.scrollTo(0, 0);
    desir(0.5);
    if (isi.current?.parentElement) tabur(isi.current.parentElement, 18);
    setFase((f) => (f === 'lorong' ? 'keluar' : f));
  }, []);
  useEffect(() => {
    if (fase !== 'keluar') return;
    const t = setTimeout(() => { setFase('halaman'); isi.current?.focus({ preventScroll: true }); }, kurangiGerak() ? 0 : 620);
    return () => clearTimeout(t);
  }, [fase]);
  const konteks = useMemo(() => ({
    toast,
    putarUlang: () => { window.scrollTo(0, 0); setUlang(true); setFase('lorong'); },
  }), [toast]);

  const terkunci = fase === 'lorong';
  useEffect(() => {
    const akar = isi.current;
    if (terkunci || !akar) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('dk-tampak');
      io.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    akar.querySelectorAll('.dk-muncul').forEach((el) => io.observe(el));
    if (kurangiGerak()) return () => io.disconnect();

    /* Lapisan bukit di kepala dan penutup bergeser dengan laju berbeda saat digulir. */
    const lapis = [...akar.querySelectorAll<HTMLElement>('[data-laju]')];
    let raf = 0;
    const gulir = () => {
      raf = 0;
      const vh = window.innerHeight;
      const kotak = lapis.map((el) => el.parentElement!.getBoundingClientRect());
      lapis.forEach((el, i) => {
        const r = kotak[i];
        if (r.bottom < -50 || r.top > vh + 50) return;
        const p = el.dataset.pangkal === 'atas' ? r.top : r.top + r.height / 2 - vh / 2;
        el.style.transform = `translate3d(0,${(-p * Number(el.dataset.laju)).toFixed(1)}px,0)`;
      });
    };
    const minta = () => { if (!raf) raf = requestAnimationFrame(gulir); };
    minta();
    window.addEventListener('scroll', minta, { passive: true });
    window.addEventListener('resize', minta);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', minta);
      window.removeEventListener('resize', minta);
    };
  }, [terkunci]);

  return (
    <div className={`dk-akar${terkunci ? ' dk-mati' : ''}`}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}
      <div className="dk-butir" aria-hidden="true" />
      <button
        className="dk-musik" type="button" aria-pressed={nyala} aria-label="Musik"
        onClick={() => { pernah.current = true; if (nyala) matikan(); else nyalakan(); }}
      ><Ikon id="musik" /></button>
      {fase === 'halaman' ? null : <Lorong d={d} keluar={fase === 'keluar'} ulang={ulang} onSentuh={mulaiSuara} onMasuk={masuk} />}
      <main className="dk-halaman" ref={isi} tabIndex={-1} inert={terkunci} aria-label={`Undangan ${pasangan}`}>
        <KonteksDiorama value={konteks}>{children}</KonteksDiorama>
      </main>
      <div role="status">{pesan ? <div className="dk-toast" key={pesan.n}>{pesan.teks}</div> : null}</div>
    </div>
  );
}
