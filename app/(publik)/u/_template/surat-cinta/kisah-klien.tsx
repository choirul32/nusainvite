'use client';

import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as PointerReact } from 'react';
import type { DataKisah } from './kisah';
import { kurangiGerak, tunda, usePantau } from './pakai-efek';
import { desis, getar, suaraWhoosh } from './bunyi';

/* Pita diurai: tarik pita ke bawah (atau ketuk) -> pita jatuh, surat terurai ke tempatnya dengan
   gerak FLIP (posisi awal diukur sebelum, akhir sesudah tata letak berubah), lalu paralaks halus saat scroll. */

type Tahap = 'terikat' | 'membuka' | 'terurai';

const KELAS: Record<Tahap, string> = { terikat: 'sc-terikat', membuka: 'sc-terikat sc-membuka', terurai: 'sc-terurai' };

export default function KisahKlien({ kisah }: { kisah: DataKisah[] }) {
  const akar = useRef<HTMLDivElement>(null);
  const isi = useRef<HTMLDivElement>(null);
  const pita = useRef<HTMLButtonElement>(null);
  const awalRect = useRef<DOMRect[] | null>(null);
  const awalPita = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [tahap, setTahap] = useState<Tahap>('terikat');
  const [paralaks, setParalaks] = useState(false);
  const [terlihat, setTerlihat] = useState(false);

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  usePantau(akar, setTerlihat, { terus: true, ambang: 0 });

  const kartu = () => [...(isi.current?.querySelectorAll<HTMLElement>('.sc-surat-kecil') ?? [])];

  const urai = () => {
    if (tahap !== 'terikat') return;
    if (pita.current) pita.current.style.transform = '';
    awalRect.current = kartu().map((el) => el.getBoundingClientRect());
    setTahap('membuka');
    suaraWhoosh(); getar(15);
    timer.current.push(tunda(650, () => setTahap('terurai')));
  };

  /* Sesudah tata letak terurai terpasang: bandingkan posisi awal dan akhir, lalu animasikan. */
  useLayoutEffect(() => {
    const awal = awalRect.current;
    if (tahap !== 'terurai' || !awal || kurangiGerak()) return;
    const el = kartu();
    const akhir = el.map((x) => x.getBoundingClientRect());
    el.forEach((x, i) => {
      x.style.transition = 'none';
      x.style.transform = `translate3d(${awal[i].left - akhir[i].left}px,${awal[i].top - akhir[i].top}px,0) rotate(${i % 2 ? 7 : -7}deg)`;
    });
    void isi.current?.offsetWidth;
    el.forEach((x, i) => {
      x.style.transition = `transform .95s var(--e-kertas) ${i * 0.16}s`;
      x.style.transform = '';
      timer.current.push(setTimeout(() => desis(0.15, 2800, 0.8, 0.1), i * 160 + 200));
    });
    timer.current.push(setTimeout(() => {
      el.forEach((x) => { x.style.transition = ''; });
      setParalaks(true);
    }, 1800));
  }, [tahap]);

  /* Paralaks: hanya saat surat sudah terurai dan bagian terlihat; posisi dibaca sebelum ditulis. */
  useEffect(() => {
    if (!paralaks || !terlihat) return;
    let raf = 0, terakhir = -1;
    const hitung = () => {
      raf = 0;
      if (scrollY === terakhir) return;
      terakhir = scrollY;
      const el = kartu();
      const tengah = innerHeight / 2;
      const pos = el.map((x) => { const r = x.getBoundingClientRect(); return r.top + r.height / 2; });
      el.forEach((x, j) => x.style.setProperty('--py', `${((pos[j] - tengah) * (j % 2 ? -0.05 : 0.035)).toFixed(1)}px`));
    };
    const saatScroll = () => { if (!raf) raf = requestAnimationFrame(hitung); };
    window.addEventListener('scroll', saatScroll, { passive: true });
    saatScroll();
    return () => { window.removeEventListener('scroll', saatScroll); cancelAnimationFrame(raf); };
  }, [paralaks, terlihat]);

  const turun = (e: PointerReact<HTMLButtonElement>) => {
    if (e.button > 0) return;
    awalPita.current = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerReact<HTMLButtonElement>) => {
    if (awalPita.current === null || tahap !== 'terikat') return;
    const d = Math.max(0, Math.min(80, e.clientY - awalPita.current));
    e.currentTarget.style.transform = `translate3d(0,${d}px,0)`;
    if (d >= 60) { awalPita.current = null; urai(); }
  };
  const lepas = (e: PointerReact<HTMLButtonElement>) => {
    awalPita.current = null;
    if (tahap === 'terikat') e.currentTarget.style.transform = '';
  };

  return (
    <div className="sc-muncul" ref={akar}>
      <div className={`sc-kisah ${KELAS[tahap]}`}>
        <div className="sc-kisah-isi" id="sc-kisah-isi" ref={isi}>
          {kisah.map((k, i) => (
            <article key={i} className="sc-surat-kecil" style={{ ['--z' as string]: Math.min(i + 1, 80) }}>
              {k.tahun ? <time>{k.tahun}</time> : null}
              <h3>{k.judul}</h3>
              <p>{k.teks}</p>
            </article>
          ))}
          <div className="sc-ikatan" aria-hidden="true" />
        </div>
        <button
          ref={pita} className="sc-pita" type="button" aria-expanded={tahap !== 'terikat'} aria-controls="sc-kisah-isi"
          onPointerDown={turun} onPointerMove={geser} onPointerUp={lepas} onClick={urai}
        >
          <svg aria-hidden="true"><use href="#sc-pita" /></svg>
          <span>Tarik pita untuk membaca</span>
        </button>
      </div>
    </div>
  );
}
