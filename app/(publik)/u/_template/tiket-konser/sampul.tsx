'use client';

import { Fragment, useEffect, useRef, useState, type PointerEvent } from 'react';
import { acak } from './format';
import { bunyiFlash, bunyiMulaiPertunjukan, bunyiSobek, bunyiSorak, bunyiTik } from './bunyi';
import { kurangiGerak } from './pakai-efek';

/* Sampul: tirai panggung + tiket yang disobek. Tarik sobekan ke bawah (atau ketuk / Enter):
   hitung 3-2-1, padam, sorot menyala, nama LED, tirai terbuka. Ketuk di mana saja = lewati. */

export type DataSampul = {
  nama1: string;
  nama2: string;
  tamu: string;
  foto: string | null;
  tanggal: string;
  jam: string;
  kursi: string;
  tur: string;
  kategori: string;
};

type Props = { d: DataSampul; onBuka: () => void; onSelesai: () => void };

const TOMBOL_GUNTING = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.1 8.1 20 20M8.1 15.9 20 4" />
  </svg>
);

export default function Sampul({ d, onBuka, onSelesai }: Props) {
  const [kelas, setKelas] = useState<string[]>([]);
  const [hitung, setHitung] = useState<number | null>(null);
  const [menarik, setMenarik] = useState(false);
  const sudahBuka = useRef(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const led = useRef<HTMLDivElement>(null);
  const stub = useRef<HTMLButtonElement>(null);
  const awalY = useRef<number | null>(null);
  const bergeser = useRef(false);

  const tambah = (...k: string[]) => setKelas((a) => [...new Set([...a, ...k.map((x) => `tk-${x}`)])]);
  const jadwal = (ms: number, fn: () => void) => { timers.current.push(setTimeout(fn, ms)); };

  /* Halaman terkunci selama sampul; selalu dilepas lagi bila komponen dilepas. */
  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    const t = timers.current;
    return () => { t.forEach(clearTimeout); document.documentElement.style.overflow = ''; };
  }, []);

  const selesai = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    tambah('count', 'open', 'done');
    document.documentElement.style.overflow = '';
    onSelesai();
  };

  const sobek = () => {
    if (sudahBuka.current) return;
    sudahBuka.current = true;
    tambah('torn');
    bunyiSobek();
    navigator.vibrate?.([18, 30, 12]);
    onBuka();
    if (kurangiGerak()) {
      jadwal(200, () => tambah('count', 'open'));
      jadwal(500, selesai);
      return;
    }
    // 3-2-1 → padam → sorot menyala satu per satu + flash + nama LED → tirai terbuka
    jadwal(450, () => tambah('count'));
    [3, 2, 1].forEach((n, i) => jadwal(550 + i * 620, () => { setHitung(n); bunyiTik(i === 2); }));
    jadwal(2420, () => { tambah('blackout'); bunyiSorak(3.2, 0.12); });
    jadwal(2850, () => { tambah('lights'); bunyiMulaiPertunjukan(); });
    const huruf = [...(led.current?.querySelectorAll('.tk-ch') ?? [])];
    huruf.forEach((c, i) => jadwal(3150 + i * 90, () => { c.classList.add('tk-on'); if (i % 3 === 0) bunyiFlash(); }));
    const akhir = 3150 + huruf.length * 90;
    jadwal(akhir + 900, () => { tambah('open'); onBuka(); });
    jadwal(akhir + 2000, selesai);
  };

  const mulaiTarik = (e: PointerEvent<HTMLButtonElement>) => {
    if (sudahBuka.current) return;
    awalY.current = e.clientY;
    bergeser.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
    setMenarik(true);
  };
  const tarik = (e: PointerEvent<HTMLButtonElement>) => {
    if (awalY.current === null || sudahBuka.current) return;
    const dy = Math.max(0, e.clientY - awalY.current);
    if (dy > 6) bergeser.current = true;
    e.currentTarget.style.transform = `translateY(${dy * 0.55}px) rotate(${Math.min(dy * 0.07, 7)}deg)`;
    if (dy > 80) sobek();
  };
  const lepas = () => {
    if (awalY.current === null) return;
    awalY.current = null;
    setMenarik(false);
    if (!sudahBuka.current && stub.current) stub.current.style.transform = '';
  };

  return (
    <div
      className={['tk-cover-gate', ...kelas].join(' ')}
      onClick={(e) => { if (sudahBuka.current && !(e.target as Element).closest('.tk-pass-stub')) selesai(); }}
    >
      <div className="tk-curtain tk-l" aria-hidden="true" />
      <div className="tk-curtain tk-r" aria-hidden="true" />
      <div className="tk-valance" aria-hidden="true" />
      <div className="tk-gate-floor" aria-hidden="true" />
      <div className="tk-gate-beam tk-b1" aria-hidden="true" />
      <div className="tk-gate-beam tk-b2" aria-hidden="true" />
      <div className="tk-gate-beam tk-b3" aria-hidden="true" />
      <div className="tk-gate-black" aria-hidden="true" />
      <div className="tk-gate-crowd" aria-hidden="true" />
      <div key={hitung ?? 'x'} className={`tk-gate-count${hitung ? ' tk-pop' : ''}`} aria-hidden="true">{hitung ?? ''}</div>
      <div className="tk-gate-led" aria-hidden="true" ref={led}>
        {[d.nama1, d.nama2].map((nama, i) => (
          <Fragment key={i}>
            {i > 0 ? <span className="tk-ch tk-amp-line">&amp;</span> : null}
            <span style={{ display: 'block' }}>
              {[...nama].map((c, k) => <span key={k} className="tk-ch">{c}</span>)}
            </span>
          </Fragment>
        ))}
      </div>

      <div className="tk-cover-pass">
        {d.foto ? <div className="tk-pass-photo" aria-hidden="true"><img src={d.foto} alt="" width={68} height={60} /></div> : null}
        <div className="tk-pass-main">
          <div className="tk-pass-head">
            <span className="tk-live-dot">ADMIT ONE</span>
            <span>{d.kategori}</span>
          </div>
          <div className="tk-pass-poster">
            <div className="tk-pass-kicker">NUSA LIVE PRESENTS</div>
            <h1 className="tk-cover-names">{d.nama1}<span className="tk-amp">&amp;</span>{d.nama2}</h1>
            <div className="tk-pass-tour">{d.tur}</div>
          </div>
          <div className="tk-pass-grid">
            <div><div className="tk-pass-k">DATE</div><div className="tk-pass-v">{d.tanggal}</div></div>
            <div><div className="tk-pass-k">GATE</div><div className="tk-pass-v">{d.jam}</div></div>
            <div><div className="tk-pass-k">SEAT</div><div className="tk-pass-v">{d.kursi}</div></div>
          </div>
          <div className="tk-pass-guest">
            <div className="tk-cover-guest-label">Pemegang Tiket</div>
            <div className="tk-cover-guest-name">{d.tamu}</div>
          </div>
        </div>
        <button
          ref={stub}
          type="button"
          className={`tk-pass-stub${menarik ? ' tk-stub-dragging' : ''}`}
          aria-label="Sobek tiket dan buka undangan"
          onPointerDown={mulaiTarik}
          onPointerMove={tarik}
          onPointerUp={lepas}
          onPointerCancel={lepas}
          onClick={() => { if (bergeser.current) { bergeser.current = false; return; } sobek(); }}
        >
          <span className="tk-stub-cut">
            <span className="tk-stub-cta">{TOMBOL_GUNTING} Sobek di sini</span>
            <span className="tk-stub-sub" style={{ display: 'block' }}>Tarik ke bawah atau ketuk untuk masuk</span>
          </span>
          <span className="tk-stub-barcode" aria-hidden="true" />
        </button>
      </div>

      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="tk-gate-flash"
          aria-hidden="true"
          style={{ left: `${6 + acak(i, 1) * 88}%`, bottom: `${40 + acak(i, 2) * 90}px`, ['--d' as string]: `${(acak(i, 3) * 2.2).toFixed(2)}s` }}
        />
      ))}
    </div>
  );
}
