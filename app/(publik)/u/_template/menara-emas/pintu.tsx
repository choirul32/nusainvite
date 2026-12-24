'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { LOBI, PINTU, SINGGAH, TUAS } from './aset';
import { denting, deru, geser, kisi, klik, lewat, suara } from './bunyi';
import { Jeruji } from './jeruji';
import { Papan } from './lantai';

/* Pembuka: di dalam lift. Tuas ditarik ke atas, kisinya menutup, lantai demi lantai lewat dan menyala, lalu
   pintu di atap terbuka. Jadwal gambarnya ada di pembuka.css; ubah keduanya. */
const CUKUP = 0.8;
type Jadwal = { tutup: number; naik: number; lama: number; tiba: number; pintu: number };
const PENUH: Jadwal = { tutup: 520, naik: 550, lama: 2900, tiba: 3500, pintu: 3850 };
const SINGKAT: Jadwal = { tutup: 260, naik: 250, lama: 1300, tiba: 1560, pintu: 1700 };
/** Detik relatif saat lantai ke-i lewat (0-1), mengikuti kurva geraknya. */
const LEWAT = [0.121, 0.267, 0.328, 0.381, 0.45];

export default function Pintu({ d, atap }: { d: DataSampul; /** Nomor lantai atap. */ atap: number }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const jeruji = useRef<Jeruji | null>(null);
  const m = useRef({ y: null as number | null, tarik: 0, usai: false, lagu: false, jam: [] as ReturnType<typeof setTimeout>[] });

  useEffect(() => {
    const [el, q] = [kanvas.current, m.current];
    if (!el) return;
    const j = new Jeruji(el, 0);
    jeruji.current = j;
    return () => { j.henti(); q.jam.forEach(clearTimeout); q.jam = []; };
  }, []);

  const pasang = (t: number, halus: boolean) => {
    m.current.tarik = t;
    kotak.current?.style.setProperty('--tarik', String(t));
    kotak.current?.toggleAttribute('data-halus', halus);
    if (halus) jeruji.current?.menuju(t * 0.5, 300); else jeruji.current?.pasang(t * 0.5);
  };
  const jalan = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true; q.y = null;
    kotak.current?.style.setProperty('--tarik', '1');
    kotak.current?.setAttribute('data-halus', '');
    klik(); getar([16, 40, 24]);
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  useEffect(() => {
    if (fase !== 'main') return;
    const [q, j, w] = [m.current, jeruji.current, singkat ? SINGKAT : PENUH];
    const pada = (ms: number, apa: () => void) => q.jam.push(setTimeout(apa, ms));
    kisi(); j?.menuju(1, w.tutup);
    pada(w.naik, () => deru(w.lama / 1000));
    LEWAT.forEach((x, i) => pada(w.naik + x * w.lama, () => lewat(i)));
    pada(w.tiba, () => { denting(); kisi(); getar(14); j?.menuju(0, singkat ? 320 : 560); });
    pada(w.pintu, geser);
  }, [fase, singkat]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || m.current.usai || (e.target as Element).closest('button')) return;
    m.current.y = e.clientY + m.current.tarik * 120;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const tarik = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (q.y === null || q.usai) return;
    const t = Math.min(1, Math.max(0, (q.y - e.clientY) / 120));
    if (Math.floor(t * 8) !== Math.floor(q.tarik * 8)) { suara.langkah(Math.floor(t * 8)); getar(5); }
    pasang(t, false);
    if (t >= CUKUP) jalan();
  };
  const lepas = () => {
    const q = m.current;
    q.y = null;
    if (!q.usai) pasang(0, true);
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    else if (!q.lagu) setTimeout(() => { q.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    pasang(1, true); klik();
    m.current.jam.push(setTimeout(jalan, 380));
  };

  const nomor = ['L', ...Array.from({ length: atap - 1 }, (_, i) => String(i + 1)), 'A'].filter((x, i) => i !== 1 || x !== '1');
  return (
    <div ref={kotak} className="tm-pintu me-pintu" onPointerDown={tekan} onPointerMove={tarik} onPointerUp={lepas} onPointerCancel={lepas}>
      <div className="me-kabin">
        <div className="me-poros" aria-hidden="true">
          {[LOBI, ...[0, 1, 2, 0, 1].map((i) => SINGGAH[i])].map((g, i) => <div key={i} className="me-singgah" style={{ '--n': i } as CSSProperties}><img src={g.src} alt="" width={g.w} height={g.h} draggable={false} fetchPriority={i ? 'low' : 'high'} /></div>)}
          <div className="me-singgah me-atap" style={{ '--n': 6 } as CSSProperties}>
            {[0, 1].map((i) => <div key={i} className={`me-daun me-daun-${i}`}><span><img src={PINTU.pancar.src} alt="" width={PINTU.pancar.w} height={PINTU.pancar.h} fetchPriority="low" draggable={false} /></span></div>)}
          </div>
        </div>
        <canvas ref={kanvas} aria-hidden="true" />
        <i className="me-sapuan" aria-hidden="true" />
        <div className="me-rangka" aria-hidden="true">
          <i /><i />
          <div className="me-skala"><ul>{Array.from({ length: 13 }, (_, i) => <li key={i} />)}</ul><b /><span><i style={{ '--banyak': nomor.length } as CSSProperties}>{nomor.map((x) => <em key={x}>{x}</em>)}</i></span></div>
        </div>
        <div className="me-konsol">
          <Papan kelas="me-sapa">
            <div className="tm-sapa">
              <p>Kepada Yth.</p>
              <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
              <p>Tarik tuasnya ke atas. Kami menunggu Anda di atap.</p>
              <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Naik ke atap</button>
            </div>
          </Papan>
          <div className="me-alur" aria-hidden="true">
            <svg viewBox="0 0 24 60"><path d="M4 18l8-10 8 10M4 32l8-10 8 10M4 46l8-10 8 10" fill="none" stroke="currentColor" strokeWidth="3" /></svg>
            <img src={TUAS.src} alt="" width={TUAS.w} height={TUAS.h} draggable={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
