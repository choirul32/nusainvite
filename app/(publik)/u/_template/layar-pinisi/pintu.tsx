'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { LAYAR } from './aset';
import { bunyiLayar, bunyiTali, laguBuka } from './bunyi';

/* Pembuka: tali layar ditarik ke bawah, dan ketujuh layar naik satu per satu mengikuti tarikan. Tali
   kembali naik saat dilepas, jadi boleh ditarik berkali-kali. Tombol menaikkan semuanya otomatis. */

const N = LAYAR.length;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const k = useRef({ naik: 0, tuju: 0, tali: 0, tarik: false, y: 0, otomatis: false, bingkai: 0, layar: 0, lagu: false, penuh: false });

  const jalan = useCallback(() => {
    const b = k.current;
    if (b.bingkai || b.penuh) return;
    let lalu = performance.now();
    const akar = kotak.current?.closest<HTMLElement>('.ad-akar');
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000);
      lalu = kini;
      if (b.otomatis) b.tuju = Math.min(N, b.tuju + dt * 4.6);
      if (!b.tarik) b.tali += ((b.otomatis ? 60 + Math.sin(kini / 90) * 46 : 0) - b.tali) * Math.min(1, dt * 11);
      b.naik += (b.tuju - b.naik) * Math.min(1, dt * 12);
      if (b.tuju >= N && N - b.naik < 0.03) b.naik = N;
      akar?.style.setProperty('--naik', b.naik.toFixed(3));
      kotak.current?.style.setProperty('--tali', `${b.tali.toFixed(1)}px`);
      const layar = Math.floor(b.naik + 0.3);
      if (layar > b.layar) { b.layar = layar; bunyiLayar(layar); getar(12); }
      if (b.naik >= N) {
        b.bingkai = 0;
        b.penuh = true;
        b.lagu = laguBuka();
        akar?.style.removeProperty('--naik');
        mulai();
        return;
      }
      b.bingkai = b.tarik || b.otomatis || Math.abs(b.tuju - b.naik) > 0.004 || Math.abs(b.tali) > 0.5 ? requestAnimationFrame(langkah) : 0;
    };
    b.bingkai = requestAnimationFrame(langkah);
  }, [mulai]);

  useEffect(() => {
    const b = k.current;
    const akar = kotak.current?.closest<HTMLElement>('.ad-akar');
    akar?.style.removeProperty('--naik');
    return () => { cancelAnimationFrame(b.bingkai); b.bingkai = 0; akar?.style.removeProperty('--naik'); };
  }, []);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button')) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    Object.assign(k.current, { tarik: true, y: e.clientY });
    bunyiTali();
    jalan();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const b = k.current;
    if (!b.tarik) return;
    const dy = e.clientY - b.y;
    b.y = e.clientY;
    b.tali = Math.max(0, Math.min(window.innerHeight * 0.34, b.tali + dy));
    /* Setiap 7% tinggi layar menaikkan satu layar; gerakan ke atas tidak menurunkannya lagi. */
    if (dy > 0) b.tuju = Math.min(N, b.tuju + dy / (window.innerHeight * 0.07));
    jalan();
  };
  const lepas = () => {
    const b = k.current;
    if (!b.tarik) return;
    b.tarik = false;
    if (b.tuju > 3.4) b.otomatis = true;
    if (b.penuh && !b.lagu) setTimeout(() => { b.lagu = laguBuka(); }, 0);
    jalan();
  };
  const naikkan = () => { if (kurangiGerak()) { k.current.tuju = N; k.current.naik = N; } k.current.otomatis = true; jalan(); };

  return (
    <div ref={kotak} className="pn-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <div className="pn-tali" aria-hidden="true"><i /><b /></div>
      <div className="pn-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'pn-panjang' : undefined}>{d.tamu}</strong>
        <p>Tarik talinya ke bawah untuk menaikkan layar.</p>
        <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={naikkan}>Naikkan layar</button>
      </div>
    </div>
  );
}
