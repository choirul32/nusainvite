'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { PanggungSvg, WARNA_TONGKAT } from './hias';
import { bunyiSorak } from './bunyi';
import { kurangiGerak } from './pakai-efek';

/* Bagian hero yang interaktif: papan LED hitung mundur dan panggung ber-lightstick. */

function Angka({ nilai, satuan }: { nilai: number; satuan: string }) {
  const teks = String(nilai).padStart(2, '0');
  /* key = nilai, jadi elemen dibuat ulang dan animasi "flip" jalan tiap angka berubah. */
  return (
    <div className="tk-cd-item">
      <div key={teks} className="tk-cd-num tk-flip">{teks}</div>
      <div className="tk-cd-unit">{satuan}</div>
    </div>
  );
}

/** Showtime dalam ... (papan LED). Nilai awal dari waktu server supaya tidak beda saat hidrasi. */
export function Hitung({ target, sekarangIso }: { target: string; sekarangIso: string }) {
  const tujuan = new Date(target).getTime();
  const [sisa, setSisa] = useState(() => Math.max(0, tujuan - new Date(sekarangIso).getTime()));

  useEffect(() => {
    if (!Number.isFinite(tujuan)) return;
    const hitung = () => setSisa(Math.max(0, tujuan - Date.now()));
    hitung();
    const jam = setInterval(hitung, 1000);
    return () => clearInterval(jam);
  }, [tujuan]);

  return (
    <div className="tk-countdown-box">
      <div className="tk-countdown-label">Showtime dalam</div>
      <div className="tk-led-board">
        <Angka nilai={Math.floor(sisa / 86_400_000)} satuan="Hari" />
        <Angka nilai={Math.floor((sisa / 3_600_000) % 24)} satuan="Jam" />
        <Angka nilai={Math.floor((sisa / 60_000) % 60)} satuan="Menit" />
        <Angka nilai={Math.floor((sisa / 1000) % 60)} satuan="Detik" />
      </div>
    </div>
  );
}

/** Ketuk panggung: lightstick menyala bergelombang dari titik ketukan. */
export function PanggungHero({ foto }: { foto: string | null }) {
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tongkat = useRef<SVGGElement>(null);
  const giliran = useRef(0);
  const [petunjuk, setPetunjuk] = useState(true);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const gelombang = (clientX: number, clientY: number) => {
    if (!svg.current || !tongkat.current || !stage.current) return;
    const kotak = svg.current.getBoundingClientRect();
    const vx = ((clientX - kotak.left) / kotak.width) * 400;
    const warna = WARNA_TONGKAT[giliran.current++ % WARNA_TONGKAT.length];
    const kurang = kurangiGerak();
    setPetunjuk(false);
    if (!kurang) {
      const rip = document.createElement('span');
      rip.className = 'tk-stage-ripple';
      rip.style.left = `${clientX - kotak.left}px`;
      rip.style.top = `${clientY - kotak.top}px`;
      stage.current.appendChild(rip);
      timers.current.push(setTimeout(() => rip.remove(), 950));
    }
    tongkat.current.querySelectorAll('.tk-sg-stick').forEach((s) => {
      const lingkaran = s.querySelector('circle');
      if (!lingkaran) return;
      const jeda = kurang ? 0 : Math.abs(Number(lingkaran.getAttribute('cx')) - vx) * 2.6;
      timers.current.push(setTimeout(() => {
        s.classList.add('tk-on');
        lingkaran.setAttribute('fill', warna);
        s.classList.remove('tk-lit');
        void s.getBoundingClientRect();
        s.classList.add('tk-lit');
      }, jeda));
    });
    bunyiSorak(1.4, 0.07, 1200);
    navigator.vibrate?.(12);
  };

  const tekanTombol = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    const b = e.currentTarget.getBoundingClientRect();
    gelombang(b.left + b.width / 2, b.top + b.height / 2);
  };

  return (
    <div
      ref={stage}
      className="tk-hero-stage"
      tabIndex={0}
      role="button"
      aria-label="Ketuk panggung untuk menyalakan lightstick penonton"
      onClick={(e) => gelombang(e.clientX, e.clientY)}
      onKeyDown={tekanTombol}
    >
      <PanggungSvg foto={foto} refSvg={svg} refTongkat={tongkat} />
      <span className={`tk-stage-hint${petunjuk ? '' : ' tk-hide'}`} aria-hidden="true">Ketuk panggung · nyalakan lightstick</span>
    </div>
  );
}
