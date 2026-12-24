'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { DAUN_PINTU, FASAD } from './aset';
import { gerigi, kunci, pintuBuka, suara } from './bunyi';
import { Cincin, Irisan, IRIS } from './ukiran';

/* Pembuka: tiga cincin ukiran di pintu diputar jari sampai polanya menyatu. Tiap cincin yang pas mengunci
   dan berubah dari kayu menjadi kaca berwarna; setelah ketiganya pas, pintu terbuka dan tamu masuk. */
const MULAI = [19, -18, 20.5];
const SIMETRI = 45;
const TOLERANSI = 4;
const dekat = (a: number) => Math.round(a / SIMETRI) * SIMETRI;

const Daun = ({ sisi }: { sisi: 'kiri' | 'kanan' }) => (
  <div className={`gc-daun gc-daun-${sisi}`}>
    <img src={DAUN_PINTU.src} alt="" width={DAUN_PINTU.w} height={DAUN_PINTU.h} draggable={false} />
    <svg className="gc-medali" viewBox="-104 -104 208 208"><Cincin ke={0} jadi /><Cincin ke={1} jadi /><Cincin ke={2} jadi /></svg>
  </div>
);

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const medali = useRef<SVGSVGElement>(null);
  const k = useRef({ sudut: [...MULAI], pas: [false, false, false], pegang: null as { ke: number; a: number } | null, tik: 0, usai: false, lagu: false, jam: [] as ReturnType<typeof setTimeout>[], bingkai: [0, 0, 0] });
  useEffect(() => { const q = k.current; return () => { q.jam.forEach(clearTimeout); q.bingkai.forEach(cancelAnimationFrame); }; }, []);

  const pasang = (ke: number, a: number) => { k.current.sudut[ke] = a; medali.current?.querySelectorAll('.gc-cincin')[ke]?.setAttribute('transform', `rotate(${a})`); };
  const masuk = useCallback(() => {
    const q = k.current;
    if (q.usai) return;
    q.usai = true;
    q.jam.push(setTimeout(() => { pintuBuka(); if (!q.pegang) q.lagu = suara.laguBuka(); mulai(); }, 620));
  }, [mulai]);
  /** Putar halus ke sudut `ke-0`, lalu kunci. */
  const kunciKe = useCallback((ke: number, ms: number) => {
    const q = k.current;
    if (q.pas[ke]) return;
    q.pas[ke] = true;
    const [awal, akhir, t0] = [q.sudut[ke], dekat(q.sudut[ke]), performance.now()];
    const langkah = (kini: number) => {
      const p = Math.min(1, (kini - t0) / ms);
      const e = 1 - (1 - p) ** 3;
      pasang(ke, awal + (akhir - awal) * e);
      if (p < 1) { q.bingkai[ke] = requestAnimationFrame(langkah); return; }
      medali.current?.querySelectorAll('.gc-cincin')[ke]?.classList.add('gc-pas');
      kunci(ke); getar([14, 30, 18]);
      kotak.current?.style.setProperty('--pas', String(q.pas.filter(Boolean).length));
      kotak.current?.classList.add('gc-disentuh');
      if (q.pas.every(Boolean)) masuk();
    };
    q.bingkai[ke] = requestAnimationFrame(langkah);
  }, [masuk]);

  const letak = (e: PointerEvent) => { const r = medali.current?.getBoundingClientRect(); if (!r) return { a: 0, r: 9 }; const [x, y] = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; return { a: (Math.atan2(x, -y) * 180) / Math.PI, r: (Math.hypot(x, y) / (r.width / 2)) * 104 }; };
  const tekan = (e: PointerEvent<SVGSVGElement>) => {
    const q = k.current;
    if (fase !== 'diam' || q.usai) return;
    const p = letak(e);
    if (p.r > 122) return;
    const tepat = p.r < IRIS[1] ? 0 : p.r < IRIS[2] ? 1 : 2;
    /* Cincin yang sudah terkunci meneruskan pegangan ke cincin terdekat yang belum. */
    const ke = [0, 1, 2].filter((i) => !q.pas[i]).sort((a, b) => Math.abs(a - tepat) - Math.abs(b - tepat))[0];
    if (ke === undefined) return;
    q.pegang = { ke, a: p.a };
    kotak.current?.classList.add('gc-disentuh');
    medali.current?.querySelectorAll('.gc-cincin').forEach((c, i) => c.classList.toggle('gc-pegang', i === ke));
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerEvent) => {
    const q = k.current;
    const g = q.pegang;
    if (!g || q.pas[g.ke]) return;
    const { a, r } = letak(e);
    let s = a - g.a;
    if (s > 180) s -= 360; else if (s < -180) s += 360;
    g.a = a;
    /* Dekat pusat, geseran kecil = sudut besar; diredam supaya cincinnya tidak melompat. */
    const baru = q.sudut[g.ke] + s * Math.min(1, r / 30);
    pasang(g.ke, baru);
    const t = Math.floor(baru / 7.5);
    if (t !== q.tik) { q.tik = t; gerigi(); getar(4); }
    if (Math.abs(baru - dekat(baru)) < TOLERANSI) kunciKe(g.ke, 130);
  };
  const lepas = () => {
    const q = k.current;
    q.pegang = null;
    medali.current?.querySelectorAll('.gc-pegang').forEach((c) => c.classList.remove('gc-pegang'));
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (q.usai && !q.lagu) q.jam.push(setTimeout(() => { if (!q.lagu) q.lagu = suara.laguBuka(); }, 700));
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    const q = k.current;
    [2, 1, 0].filter((i) => !q.pas[i]).forEach((i, n) => q.jam.push(setTimeout(() => kunciKe(i, 520), n * 430)));
  };

  return (
    <div ref={kotak} className="tm-pintu gc-pintu">
      <h1 className="ad-samar">Undangan {d.nama1} dan {d.nama2}</h1>
      <Irisan />
      <div className="gc-maju">
        <div className="gc-gerbang">
          <div className="gc-lubang" aria-hidden="true"><Daun sisi="kiri" /><Daun sisi="kanan" /><i className="gc-celah" /></div>
          <img className="gc-fasad" src={FASAD.src} alt="" width={FASAD.w} height={FASAD.h} draggable={false} fetchPriority="high" />
          {(['kiri', 'kanan'] as const).map((s) => <div key={s} className={`gc-samping gc-samping-${s}`} aria-hidden="true"><img src={DAUN_PINTU.src} alt="" draggable={false} /><img src={FASAD.src} alt="" draggable={false} /></div>)}
          <svg ref={medali} className="gc-medali gc-putar" viewBox="-104 -104 208 208" aria-hidden="true" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
            <Cincin ke={0} sudut={MULAI[0]} /><Cincin ke={1} sudut={MULAI[1]} /><Cincin ke={2} sudut={MULAI[2]} />
            <g className="gc-petunjuk"><path d="M-58-84A102 102 0 0 1 44-92" fill="none" stroke="#fffaf0" strokeWidth="5" strokeLinecap="round" /><path d="M30-103L47-91L28-81" fill="none" stroke="#fffaf0" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>
          </svg>
        </div>
      </div>
      <div className="tm-sapa gc-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>Putar tiap cincin sampai garis ukirannya menyambung.</p>
        <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Bukakan pintunya</button>
      </div>
      <i className="gc-silau" aria-hidden="true" />
    </div>
  );
}
