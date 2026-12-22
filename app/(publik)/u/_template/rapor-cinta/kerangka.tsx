'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { KonteksRapor, type Kehadiran } from './konteks';
import Sampul from './sampul';

/* Kerangka Rapor Cinta: sampul, musik dasbor, toast, dan halaman yang muncul saat digulir. Sebelum
   sampul dibuka, akar dikunci setinggi layar (rc-mati) dan isinya inert. */

type Props = {
  pasangan: string; tanggal: string; tamu: string; musik: string | null; hadirAwal: Kehadiran; children: ReactNode;
};

export default function Kerangka({ pasangan, tanggal, tamu, musik, hadirAwal, children }: Props) {
  const isi = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [buka, setBuka] = useState(false);
  const [lepas, setLepas] = useState(false);
  const [nyala, setNyala] = useState(false);
  const [hadir, setHadir] = useState<Kehadiran>(hadirAwal);
  const [pesan, setPesan] = useState<{ teks: string; n: number } | null>(null);

  const toast = useCallback((teks: string) => setPesan((p) => ({ teks, n: (p?.n ?? 0) + 1 })), []);
  const rapor = useMemo(() => ({ toast, hadir, setHadir }), [toast, hadir]);
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), 2600);
    return () => clearTimeout(t);
  }, [pesan]);

  const nyalakan = useCallback(() => {
    audio.current?.play().then(() => setNyala(true)).catch(() => setNyala(false));
  }, []);
  const matikan = useCallback(() => { audio.current?.pause(); setNyala(false); }, []);

  /* Tab disembunyikan: musik berhenti, lanjut saat kembali bila tadinya menyala. */
  const lanjut = useRef(false);
  useEffect(() => {
    const saatUbah = () => {
      if (document.hidden && nyala) { lanjut.current = true; matikan(); }
      else if (!document.hidden && lanjut.current) { lanjut.current = false; nyalakan(); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => document.removeEventListener('visibilitychange', saatUbah);
  }, [nyala, nyalakan, matikan]);

  const saatBuka = () => {
    window.scrollTo(0, 0);
    setBuka(true);
    nyalakan();
  };
  useEffect(() => {
    if (!buka) return;
    const t = setTimeout(() => setLepas(true), 1500);
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('rc-terlihat');
      io.unobserve(e.target);
    }), { rootMargin: '0px 0px -12% 0px' });
    isi.current?.querySelectorAll('.rc-muncul').forEach((el) => io.observe(el));
    return () => { clearTimeout(t); io.disconnect(); };
  }, [buka]);

  return (
    <div className={`rc-akar${buka ? '' : ' rc-mati'}`}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}
      {lepas ? null : <Sampul pasangan={pasangan} tanggal={tanggal} tamu={tamu} buka={buka} onBuka={saatBuka} />}
      <main className="rc-isi" ref={isi} inert={!buka} aria-label={`Undangan ${pasangan}`}>
        <KonteksRapor value={rapor}>{children}</KonteksRapor>
      </main>
      {musik && buka ? (
        <button className={`rc-musik${nyala ? ' rc-main' : ''}`} type="button" aria-pressed={nyala} aria-label="Musik" onClick={nyala ? matikan : nyalakan}>
          <span aria-hidden="true">♪</span>
        </button>
      ) : null}
      <div role="status">{pesan ? <div className="rc-toast" key={pesan.n}>{pesan.teks}</div> : null}</div>
    </div>
  );
}
