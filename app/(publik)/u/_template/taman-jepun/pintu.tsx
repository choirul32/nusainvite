'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { bunyiKuncup, laguBuka } from './bunyi';
import Kuncup from './kuncup';

/* Pembuka: kuncup jepun di celah menara ditahan sampai mekar. Dilepas sebelum mekar, kuncup menutup lagi;
   ketukan biasa atau papan ketik memekarkannya otomatis. */

const LAMA = 1.7;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const tombol = useRef<HTMLButtonElement>(null);
  const k = useRef({ p: 0, tahan: false, sejak: 0, otomatis: false, abaikan: false, bingkai: 0, langkah: 0, lagu: false, mekar: false });

  const jalan = useCallback(() => {
    const b = k.current;
    if (b.bingkai || b.mekar) return;
    let lalu = performance.now();
    const maju = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000);
      lalu = kini;
      b.p = Math.max(0, Math.min(1, b.p + (b.tahan || b.otomatis ? dt / LAMA : -dt / 1.1)));
      tombol.current?.style.setProperty('--p', String(b.p * b.p * (3 - 2 * b.p)));
      tombol.current?.style.setProperty('--maju', String(b.p));
      const langkah = Math.floor(b.p * 8);
      if (langkah > b.langkah) { bunyiKuncup(langkah); if (langkah % 2 === 0) getar(8); }
      b.langkah = langkah;
      if (b.p >= 1) { b.bingkai = 0; b.mekar = true; b.lagu = laguBuka(); mulai(); return; }
      b.bingkai = b.p > 0 || b.tahan || b.otomatis ? requestAnimationFrame(maju) : 0;
    };
    b.bingkai = requestAnimationFrame(maju);
  }, [mulai]);
  useEffect(() => { const b = k.current; return () => { cancelAnimationFrame(b.bingkai); b.bingkai = 0; }; }, []);

  const tekan = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(k.current, { tahan: true, sejak: e.timeStamp, abaikan: false });
    jalan();
  };
  const lepas = (e: PointerEvent<HTMLButtonElement>) => {
    const b = k.current;
    b.tahan = false;
    if (e.timeStamp - b.sejak > 350) b.abaikan = true;
    /* Di layar sentuh suara baru diizinkan saat jari diangkat, padahal kuncup sudah mekar selagi ditahan. */
    if (b.mekar && !b.lagu) setTimeout(() => { b.lagu = laguBuka(); }, 0);
  };
  const klik = () => {
    const b = k.current;
    if (b.abaikan) { b.abaikan = false; return; }
    b.otomatis = true;
    jalan();
  };

  return (
    <div className="tj-pintu">
      <div className="tj-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tj-panjang' : undefined}>{d.tamu}</strong>
        <p>Tahan kuncup jepun ini sampai mekar.</p>
      </div>
      <button ref={tombol} className="tj-tahan" type="button" disabled={fase !== 'diam'} aria-label="Buka undangan" onPointerDown={tekan} onPointerUp={lepas} onPointerCancel={lepas} onClick={klik} onContextMenu={(e) => e.preventDefault()}>
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" /><circle cx="60" cy="60" r="56" pathLength={100} /></svg>
        <Kuncup />
      </button>
    </div>
  );
}
