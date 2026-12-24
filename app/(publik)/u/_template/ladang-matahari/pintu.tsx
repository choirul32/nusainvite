'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { suara } from './bunyi';

/* Pembuka: matahari ditarik naik. Satu variabel --sp (0 terbenam, 1 terbit) di akar menggerakkan matahari,
   warna langit, dan semua bunga di panggung. Dilepas sebelum tinggi, matahari turun lagi. */

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const k = useRef({ p: 0, mau: 0, tarik: false, y: 0, awal: 0, otomatis: false, usai: false, lagu: false, langkah: 0, bingkai: 0 });

  const jalan = useCallback(() => {
    const b = k.current;
    if (b.bingkai || b.usai) return;
    let lalu = performance.now();
    const maju = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000);
      lalu = kini;
      if (b.otomatis) b.mau = Math.min(1, b.mau + dt / 1.7);
      else if (!b.tarik) b.mau = Math.max(0, b.mau - dt / 1.6);
      b.p += (b.mau - b.p) * Math.min(1, dt * 11);
      const akar = kotak.current?.closest<HTMLElement>('.ad-akar');
      akar?.style.setProperty('--sp', b.p.toFixed(4));
      const langkah = Math.floor(b.p * 9);
      if (langkah > b.langkah) { suara.langkah(langkah + 1); getar(7); }
      b.langkah = langkah;
      if (b.p > 0.93) { b.bingkai = 0; b.usai = true; akar?.style.removeProperty('--sp'); b.lagu = suara.laguBuka(); mulai(); return; }
      b.bingkai = b.tarik || b.otomatis || b.p > 0.002 ? requestAnimationFrame(maju) : 0;
    };
    b.bingkai = requestAnimationFrame(maju);
  }, [mulai]);
  useEffect(() => { const b = k.current; const akar = kotak.current?.closest<HTMLElement>('.ad-akar'); return () => { cancelAnimationFrame(b.bingkai); b.bingkai = 0; akar?.style.removeProperty('--sp'); }; }, []);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button') || k.current.otomatis) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(k.current, { tarik: true, y: e.clientY, awal: k.current.mau });
    jalan();
  };
  const lepas = () => { const b = k.current; b.tarik = false; if (b.usai && !b.lagu) setTimeout(() => { b.lagu = suara.laguBuka(); }, 0); };

  return (
    <div ref={kotak} className="tm-pintu lm-pintu" onPointerDown={tekan} onPointerMove={(e) => { const b = k.current; if (b.tarik) b.mau = Math.max(0, Math.min(1, b.awal + (b.y - e.clientY) / (e.currentTarget.clientHeight * 0.4))); }} onPointerUp={lepas} onPointerCancel={lepas}>
      <div className="tm-sapa lm-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>Tarik mataharinya naik. Ladang ini sedang menunggu pagi.</p>
        <button className="ad-tombol" type="button" disabled={fase !== 'diam'} onClick={() => { k.current.otomatis = true; jalan(); }}>Terbitkan matahari</button>
      </div>
      <svg className="lm-panah" viewBox="0 0 40 60" aria-hidden="true"><path d="M8 26 20 14l12 12M8 44l12-12 12 12" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}
