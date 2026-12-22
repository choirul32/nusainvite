'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { aktifkanBunyi, harpa, suaraKoin, suaraLevel } from './bunyi';
import { hitungXp, type InfoStage } from './data';
import Gerbang from './gerbang';
import { KonteksPermainan } from './konteks';
import { Ikon } from './umum';

/* Kerangka Peta Petualangan: gerbang, HUD (stage, XP, peta mini, suara), dok navigasi, toast, dan
   pengamat gulir yang memberi cap CHECKPOINT. Sebelum petualangan dimulai, akar dikunci setinggi
   layar (pt-mati) dan isinya inert. Musik dari dasbor; bila kosong, harpa sintesis. */

type Props = {
  tamu: string; pasangan: string; versi: string; inisial: string; musik: string | null;
  stage: InfoStage[]; adaBonus: boolean; sudahRsvp: boolean; children: ReactNode;
};

/* Posisi tetap (bukan acak) supaya HTML server dan klien sama. */
const KUNANG = Array.from({ length: 14 }, (_, i) => ({
  width: 3 + (i % 5), height: 3 + (i % 5), left: `${(i * 37 + 9) % 100}%`, top: `${(i * 61 + 14) % 100}%`,
  animationDuration: `${4 + (i % 6)}s`, animationDelay: `${-(i % 7)}s`,
}));

const id = (s: InfoStage) => `pt-st-${s.kunci}`;

export default function Kerangka({ tamu, pasangan, versi, inisial, musik, stage, adaBonus, sudahRsvp, children }: Props) {
  const isi = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const dok = useRef<HTMLElement>(null);
  const [mulai, setMulai] = useState(false);
  const [nyala, setNyala] = useState(false);
  const [aktif, setAktif] = useState(0);
  const [tercapai, setTercapai] = useState<ReadonlySet<string>>(new Set());
  const [bonusRsvp, setBonusRsvp] = useState(sudahRsvp);
  const [pesan, setPesan] = useState<{ teks: string; n: number } | null>(null);

  const toast = useCallback((teks: string) => setPesan((p) => ({ teks, n: (p?.n ?? 0) + 1 })), []);
  const permainan = useMemo(() => ({ toast, bonus: () => setBonusRsvp(true) }), [toast]);
  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), 2800);
    return () => clearTimeout(t);
  }, [pesan]);

  const xp = hitungXp(tercapai.size, stage.length, adaBonus, bonusRsvp);
  useEffect(() => {
    if (xp < 100) return;
    const t = setTimeout(() => { suaraLevel(); toast('LEVEL UP! 100 XP. Sampai jumpa di Kastil Pelaminan'); }, 400);
    return () => clearTimeout(t);
  }, [xp, toast]);

  const nyalakan = useCallback(() => {
    const ok = aktifkanBunyi(true);
    if (musik && audio.current) audio.current.play().then(() => setNyala(true)).catch(() => setNyala(false));
    else { harpa(true); setNyala(ok); }
  }, [musik]);
  const matikan = useCallback(() => {
    if (musik) audio.current?.pause(); else harpa(false);
    aktifkanBunyi(false);
    setNyala(false);
  }, [musik]);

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
  useEffect(() => () => { harpa(false); aktifkanBunyi(false); }, []);

  useEffect(() => {
    const akar = isi.current;
    if (!mulai || !akar) return;
    const semua = [...akar.querySelectorAll<HTMLElement>('.pt-stage')];
    const pengamat = (saat: (el: HTMLElement) => void, opsi: IntersectionObserverInit, sekali = true) => {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        saat(e.target as HTMLElement);
        if (sekali) io.unobserve(e.target);
      }), opsi);
      return io;
    };
    const muncul = pengamat((el) => el.classList.add('pt-tampak'), { rootMargin: '0px 0px -6% 0px', threshold: 0.02 });
    const jejak = pengamat((el) => el.classList.add('pt-jalan'), { rootMargin: '0px 0px -20% 0px' });
    const cek = pengamat((el) => {
      el.classList.add('pt-tercapai');
      suaraKoin();
      setTercapai((s) => new Set(s).add(el.id));
    }, { rootMargin: '0px 0px -45% 0px' });
    const kini = pengamat((el) => setAktif(Math.max(0, semua.indexOf(el))), { rootMargin: '-40% 0px -55% 0px' }, false);
    semua.forEach((s) => muncul.observe(s));
    /* Cap dan koin menunggu gerbang selesai memudar. */
    const t = setTimeout(() => {
      semua.forEach((s) => { cek.observe(s); kini.observe(s); });
      akar.querySelectorAll('.pt-jejak').forEach((j) => jejak.observe(j));
    }, 800);
    return () => { clearTimeout(t); [muncul, jejak, cek, kini].forEach((io) => io.disconnect()); };
  }, [mulai]);

  /* Tautan aktif di dok selalu terlihat. */
  useEffect(() => {
    const d = dok.current;
    const a = d?.children[aktif] as HTMLElement | undefined;
    if (d && a) d.scrollTo({ left: a.offsetLeft - (d.clientWidth - a.offsetWidth) / 2, behavior: kurangiGerak() ? 'auto' : 'smooth' });
  }, [aktif]);

  const keStage = (e: MouseEvent, s: InfoStage) => {
    e.preventDefault();
    document.getElementById(id(s))?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'start' });
  };

  const persen = stage.length > 1 ? aktif / (stage.length - 1) : 0;
  const kiri = (p: number) => `calc(6px + (100% - 12px) * ${p})`;

  return (
    <div className={`pt-akar ${mulai ? 'pt-js' : 'pt-mati'}`}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" style={{ display: 'none' }} /> : null}
      <div className="pt-kunang" aria-hidden="true">{KUNANG.map((g, i) => <span key={i} style={g} />)}</div>
      <Gerbang
        tamu={tamu} pasangan={pasangan} versi={versi} inisial={inisial} onSegel={nyalakan}
        onMulai={() => { window.scrollTo(0, 0); setMulai(true); }}
      />
      <header className="pt-hud" inert={!mulai}>
        <div className="pt-hud-baris">
          <span className="pt-hud-stage">Stage {aktif + 1}/{stage.length} · {stage[aktif]?.nama}</span>
          <div className="pt-hud-kanan">
            <span className="pt-hud-xp">XP {xp}/100</span>
            <button className="pt-tbl" type="button" aria-pressed={nyala} aria-label="Suara" onClick={nyala ? matikan : nyalakan}>
              <Ikon id="not" />{nyala ? 'Jeda' : 'BGM'}
            </button>
          </div>
        </div>
        <div className="pt-mini" aria-hidden="true">
          <div className="pt-mini-isi" style={{ width: `calc((100% - 12px) * ${persen})` }} />
          {stage.map((s, i) => (
            <span
              key={s.kunci} style={{ left: kiri(stage.length > 1 ? i / (stage.length - 1) : 0) }}
              className={`pt-mini-titik${i === stage.length - 1 ? ' pt-akhir' : ''}${tercapai.has(id(s)) ? ' pt-lewat' : ''}`}
            />
          ))}
          <svg className="pt-mini-bidak" style={{ left: kiri(persen) }}><use href="#pt-bidak" /></svg>
        </div>
      </header>
      <main className="pt-dunia" ref={isi} inert={!mulai} aria-label={`Undangan ${pasangan}`}>
        <KonteksPermainan value={permainan}>{children}</KonteksPermainan>
      </main>
      <nav className={`pt-dok${mulai ? ' pt-tampil' : ''}`} ref={dok} aria-label="Navigasi stage" inert={!mulai}>
        {stage.map((s, i) => (
          <a key={s.kunci} href={`#${id(s)}`} className={i === aktif ? 'pt-aktif' : undefined} aria-current={i === aktif ? 'location' : undefined} onClick={(e) => keStage(e, s)}>
            {s.nama}
          </a>
        ))}
      </nav>
      <div role="status">{pesan ? <div className="pt-toast" key={pesan.n}>{pesan.teks}</div> : null}</div>
    </div>
  );
}
