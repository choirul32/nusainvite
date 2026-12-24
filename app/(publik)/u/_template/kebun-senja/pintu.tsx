'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import Tokoh from '../laris/tokoh';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { AYAM, HAMPAR, PINTU } from './aset';
import { bentur, derit, kotek, suara } from './bunyi';
import { Bendera, Perca } from './hiasan';

/* Pembuka: pintu lumbung digeser di relnya. Pintunya berat: ia menyusul jari, meluncur sendiri setelah
   dilepas, dan setelah cukup lebar terus terbuka sampai membentur ganjalnya. */
const CUKUP = 0.4;
const UJUNG = 1.16;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const daun = useRef<HTMLDivElement>(null);
  const m = useRef({ p: 0, v: 0, tuju: 0, jari: null as number | null, awal: 0, usai: false, lagu: false, bingkai: 0, lalu: 0, detak: 0 });

  useEffect(() => { const q = m.current; return () => cancelAnimationFrame(q.bingkai); }, []);

  const sambung = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true; q.jari = null;
    getar([14, 40, 22]);
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  const jalan = useCallback(() => {
    const q = m.current;
    if (q.bingkai) return;
    q.lalu = performance.now();
    const langkah = (kini: number) => {
      const dt = Math.min(0.033, (kini - q.lalu) / 1000);
      q.lalu = kini;
      if (q.usai) q.v += (3.1 - q.v * 2.4) * dt;
      else if (q.jari !== null) q.v += ((q.tuju - q.p) * 130 - q.v * 19) * dt;
      else q.v -= q.v * 2.1 * dt;
      q.p += q.v * dt;
      if (q.p < 0) { q.p = 0; q.v = 0; }
      if (q.p >= UJUNG) { q.p = UJUNG; q.v = 0; bentur(); getar(24); }
      if (Math.abs(q.p - q.detak) > 0.06) { q.detak = q.p; derit(Math.min(1, Math.abs(q.v))); if (!q.usai) getar(4); }
      kotak.current?.style.setProperty('--g', q.p.toFixed(4));
      if (!q.usai && q.p >= CUKUP) sambung();
      q.bingkai = q.p < UJUNG && (q.usai || q.jari !== null || Math.abs(q.v) > 0.01) ? requestAnimationFrame(langkah) : 0;
    };
    q.bingkai = requestAnimationFrame(langkah);
  }, [sambung]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || (e.target as Element).closest('button')) return;
    const q = m.current;
    q.jari = e.clientX; q.awal = q.p; q.tuju = q.p;
    kotak.current?.classList.add('kb-disentuh');
    e.currentTarget.setPointerCapture(e.pointerId);
    jalan();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (q.jari === null) return;
    q.tuju = Math.max(0, q.awal + (e.clientX - q.jari) / ((daun.current?.offsetWidth ?? 360) * 0.86));
  };
  const lepas = () => {
    const q = m.current;
    q.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (q.usai && !q.lagu) setTimeout(() => { q.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => { if (kurangiGerak()) { mulai(); return; } sambung(); jalan(); };

  return (
    <div ref={kotak} className="tm-pintu kb-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <div className="kb-maju">
        <div className="kb-dinding" aria-hidden="true">
          <i className="kb-atas" /><i className="kb-sisi" /><i className="kb-sisi kb-sisi-kanan" /><i className="kb-tanah" />
          <Perca benih={3} kelas="kb-papan-kiri" /><Perca benih={38} kelas="kb-papan-kanan" />
          <i className="kb-celah" />
        </div>
        <div ref={daun} className="kb-daun" aria-hidden="true">
          <img src={PINTU.src} alt="" width={PINTU.w} height={PINTU.h} draggable={false} fetchPriority="high" />
          <Perca benih={5} kelas="kb-papan-pintu" />
          <svg className="kb-ajak" viewBox="0 0 64 24"><path d="M2 12h52M42 3l12 9-12 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="square" /></svg>
        </div>
        <i className="kb-rel" aria-hidden="true" />
        <Bendera jumlah={7} lendut={30} />
        <i className="kb-sinar" aria-hidden="true" />
        <i className="kb-rumput" aria-hidden="true" style={{ backgroundImage: `url(${HAMPAR})` }} />
      </div>
      <div className="kb-sapa">
        <Tokoh g={AYAM} nama="ayam kampung" kelas={`kb-ayam${fase === 'main' ? ' lr-aksi' : ''}`} bunyi={kotek} />
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Geser pintu lumbung ini ke kanan. Mejanya sudah kami siapkan.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Bukakan pintunya</button>
        </div>
      </div>
    </div>
  );
}
