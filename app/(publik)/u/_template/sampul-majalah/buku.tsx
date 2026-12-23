'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { efek, jedaKonteks } from '../popup-jawa/bunyi';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { musikMajalah, suaraBalik } from './bunyi';
import { jadiBalik, kemajuan, lajuJari, lipatan } from './lipat';
import { KonteksPindah } from './pindah';
import Segel from './segel';

/* Majalahnya: satu halaman terlihat, halaman lain di bawahnya. Halaman dilipat mengikuti jari, lewat
   tombol, atau panah papan ketik. Isi yang lebih tinggi dari layar digulir di dalam halamannya. */

export type Halaman = { kunci: string; nama: string; kelas?: string; isi: ReactNode };
type Props = { halaman: Halaman[]; musik: string | null; mulaiDi: string | null };
/** Lembar `atas` sedang dilipat di atas lembar `bawah`. */
type Balik = { atas: number; bawah: number; maju: boolean };

const DIAM = 'dialog, input, textarea, select, [data-diam]';

export default function Buku({ halaman, musik, mulaiDi }: Props) {
  const awal = Math.max(0, halaman.findIndex((h) => h.kunci === mulaiDi));
  const [segel, setSegel] = useState<'utuh' | 'lepas' | 'hilang'>(mulaiDi ? 'hilang' : 'utuh');
  const [ke, setKe] = useState(awal);
  const [balik, setBalik] = useState<Balik | null>(null);
  const [nyala, setNyala] = useState(false);
  const buku = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const sudah = useRef(false);
  const sibuk = useRef(false);
  const kemaju = useRef(0);
  const bingkai = useRef(0);
  const jari = useRef<{ x: number; y: number; jejak: [number, number][]; maju: boolean | null } | null>(null);

  /* ---- Suara ---- */
  useEffect(() => {
    const saatUbah = () => {
      const a = audio.current;
      jedaKonteks(document.hidden);
      if (!a) return;
      if (document.hidden && !a.paused) { a.pause(); lanjut.current = true; }
      else if (!document.hidden && lanjut.current) { lanjut.current = false; a.play().catch(() => setNyala(false)); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => { document.removeEventListener('visibilitychange', saatUbah); musikMajalah(false); cancelAnimationFrame(bingkai.current); };
  }, []);
  const suara = (hidup: boolean) => {
    efek.aktif = hidup;
    setNyala(hidup);
    if (!musik) musikMajalah(hidup);
    const a = audio.current;
    if (!a) return;
    if (hidup) a.play().catch(() => { /* ditolak peramban; tombol suara bisa dicoba lagi */ });
    else a.pause();
  };
  const suaraAwal = () => { if (!sudah.current) { sudah.current = true; suara(true); } };

  /* ---- Lipatan ---- */
  const lipat = (p: number) => {
    const b = buku.current;
    if (!b) return;
    kemaju.current = p;
    const l = lipatan(p, b.clientWidth, b.clientHeight);
    b.style.setProperty('--x', `${l.x}px`);
    b.style.setProperty('--k', `${l.k}px`);
    b.style.setProperty('--sudut', `${l.sudut}deg`);
  };
  const lembar = (i: number) => buku.current?.children[i]?.querySelector<HTMLElement>('.mj-kertas');
  const mulaiBalik = useCallback((tujuan: number, dari: number) => {
    const maju = tujuan > dari;
    lembar(tujuan)?.scrollTo(0, 0);
    lipat(maju ? 0 : 1);
    setBalik(maju ? { atas: dari, bawah: tujuan, maju } : { atas: tujuan, bawah: dari, maju });
  }, []);
  const tuntaskan = useCallback((tujuan: number, maju: boolean, jadi: boolean, pindahFokus: boolean) => {
    const akhir = maju === jadi ? 1 : 0;
    const usai = () => {
      if (jadi) setKe(tujuan);
      setBalik(null);
      sibuk.current = false;
      if (jadi && pindahFokus) setTimeout(() => lembar(tujuan)?.focus({ preventScroll: true }), 0);
    };
    if (jadi) { suaraBalik(); getar(8); }
    if (kurangiGerak()) { lipat(akhir); usai(); return; }
    const mula = kemaju.current;
    const lama = 220 + 480 * Math.abs(akhir - mula);
    const t0 = performance.now();
    const langkah = (t: number) => {
      const u = Math.min(1, Math.max(0, (t - t0) / lama));
      const e = mula === 0 || mula === 1 ? u * u * (3 - 2 * u) : 1 - (1 - u) ** 3;
      lipat(mula + (akhir - mula) * e);
      if (u < 1) bingkai.current = requestAnimationFrame(langkah);
      else usai();
    };
    bingkai.current = requestAnimationFrame(langkah);
  }, []);
  const bukaHalaman = useCallback((tujuan: number) => {
    if (sibuk.current || segel === 'utuh' || tujuan === ke || tujuan < 0 || tujuan >= halaman.length) return;
    sibuk.current = true;
    mulaiBalik(tujuan, ke);
    tuntaskan(tujuan, tujuan > ke, true, true);
  }, [halaman.length, ke, mulaiBalik, segel, tuntaskan]);
  const pindah = useCallback((kunci: string) => bukaHalaman(halaman.findIndex((h) => h.kunci === kunci)), [bukaHalaman, halaman]);

  useEffect(() => {
    const tombol = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || (e.target as HTMLElement).closest?.(DIAM)) return;
      if (e.key === 'ArrowRight') bukaHalaman(ke + 1);
      if (e.key === 'ArrowLeft') bukaHalaman(ke - 1);
    };
    window.addEventListener('keydown', tombol);
    return () => window.removeEventListener('keydown', tombol);
  }, [bukaHalaman, ke]);

  /* ---- Jari / tetikus ---- */
  const turun = (e: PointerEvent<HTMLDivElement>) => {
    if (sibuk.current || segel === 'utuh' || e.button !== 0 || (e.target as HTMLElement).closest(DIAM)) return;
    jari.current = { x: e.clientX, y: e.clientY, jejak: [[e.timeStamp, e.clientX]], maju: null };
  };
  const gerak = (e: PointerEvent<HTMLDivElement>) => {
    const j = jari.current;
    if (!j) return;
    const dx = e.clientX - j.x;
    if (j.maju === null) {
      if (Math.abs(dx) < 9 && Math.abs(e.clientY - j.y) < 9) return;
      const maju = dx < 0;
      const tujuan = ke + (maju ? 1 : -1);
      if (Math.abs(dx) < Math.abs(e.clientY - j.y) * 1.2 || tujuan < 0 || tujuan >= halaman.length) { jari.current = null; return; }
      /* Menyorot teks dengan tetikus tidak boleh ikut membalik halaman. */
      window.getSelection()?.removeAllRanges();
      e.currentTarget.setPointerCapture(e.pointerId);
      j.maju = maju;
      sibuk.current = true;
      mulaiBalik(tujuan, ke);
    }
    j.jejak = [...j.jejak.slice(-12), [e.timeStamp, e.clientX]];
    lipat(kemajuan(dx, e.currentTarget.clientWidth, j.maju));
  };
  const naik = (e: PointerEvent<HTMLDivElement>) => {
    const j = jari.current;
    jari.current = null;
    if (!j || j.maju === null) return;
    const jadi = e.type === 'pointerup' && jadiBalik(e.clientX - j.x, lajuJari(j.jejak, e.timeStamp), e.currentTarget.clientWidth, j.maju);
    tuntaskan(ke + (j.maju ? 1 : -1), j.maju, jadi, false);
  };

  const letak = (i: number) => (balik ? (i === balik.atas ? ' mj-atas' : i === balik.bawah ? ' mj-bawah' : '') : i === ke ? ' mj-kini' : '');

  return (
    <KonteksPindah value={pindah}>
      <div className="mj-akar">
        {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
        <main className={`mj-buku${balik ? ' mj-melipat' : ''}`} ref={buku} onPointerDown={turun} onPointerMove={gerak} onPointerUp={naik} onPointerCancel={naik}>
          {halaman.map((h, i) => (
            <section key={h.kunci} className={`mj-lembar${letak(i)}`} aria-label={h.nama} inert={i !== ke || balik !== null}>
              <div className={`mj-kertas ${h.kelas ?? ''}`} tabIndex={-1} inert={h.kunci === 'sampul' && segel === 'utuh'}>{h.isi}</div>
              {h.kunci === 'sampul' && segel !== 'hilang' ? (
                <Segel lepas={segel === 'lepas'} onSuara={suaraAwal} onLepas={() => { setSegel('lepas'); setTimeout(() => setSegel('hilang'), 1100); }} />
              ) : null}
            </section>
          ))}
          <i className="mj-teduh" aria-hidden="true" />
          <div className="mj-balikan" aria-hidden="true"><i /></div>
        </main>
        <nav className="mj-nav" aria-label="Halaman majalah" inert={segel === 'utuh'}>
          <button type="button" aria-label="Halaman sebelumnya" disabled={ke === 0} onClick={() => { suaraAwal(); bukaHalaman(ke - 1); }}><Panah kiri /></button>
          <button className="mj-nomor" type="button" onClick={() => { suaraAwal(); pindah('isi'); }}>Daftar isi <span aria-live="polite">{ke + 1}<span className="mj-baca"> dari </span><i aria-hidden="true">/</i>{halaman.length}</span></button>
          <button type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={() => { sudah.current = true; suara(!nyala); }}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" /><path d={nyala ? 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' : 'M17 9.5l5 5M22 9.5l-5 5'} /></svg>
          </button>
          <button className="mj-lanjut" type="button" aria-label="Halaman berikutnya" disabled={ke === halaman.length - 1} onClick={() => { suaraAwal(); bukaHalaman(ke + 1); }}><Panah /></button>
        </nav>
      </div>
    </KonteksPindah>
  );
}

function Panah({ kiri = false }: { kiri?: boolean }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={kiri ? 'M20 12H4m7-7-7 7 7 7' : 'M4 12h16m-7-7 7 7-7 7'} /></svg>;
}
