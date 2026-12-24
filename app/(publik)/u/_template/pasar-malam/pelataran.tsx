'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, type CSSProperties } from 'react';
import { usePembuka } from '../adat/akar';
import { kurangiGerak } from '../popup-jawa/gerak';
import { BALON, KABIN, KAKI, ORANG, RODA, TENDA } from './aset';
import Kejar from './kejar';
import { Kembang } from './kembang';
import { langit, Lampu } from './lampu';

/* Pelataran di belakang mempelai: bianglala berputar, tenda, orang lewat, balon, kawat lampu, kembang api. */
const JALAN = [[0, 38, -4], [4, 31, -9], [2, 44, -30], [3, 34, -26], [1, 40, -21], [5, 29, -16]];

export default function Pelataran() {
  const kawat = useRef<HTMLCanvasElement>(null);
  const api = useRef<HTMLCanvasElement>(null);
  const { fase } = usePembuka();
  const buka = fase !== 'diam';
  const selesai = fase === 'selesai';

  useEffect(() => {
    if (!kawat.current || !buka) return;
    const m = new Lampu(kawat.current, langit);
    m.langsung();
    return () => m.lepas();
  }, [buka]);

  useEffect(() => {
    const el = api.current;
    const panggung = el?.closest('.ad-panggung');
    if (!el || !panggung || !selesai || kurangiGerak()) return;
    const m = new Kembang(el);
    const saat = (e: Event) => {
      if ((e.target as Element).closest('a,button')) return;
      const r = el.getBoundingClientRect();
      const p = e as MouseEvent;
      m.luncur(p.clientX - r.left, Math.min(p.clientY - r.top, r.height * 0.6));
    };
    panggung.addEventListener('click', saat);
    const jam = [250, 700, 1250].map((t) => setTimeout(() => m.acak(), t));
    const rutin = setInterval(() => { if (m.tampak) m.acak(); }, 4600);
    return () => { panggung.removeEventListener('click', saat); jam.forEach(clearTimeout); clearInterval(rutin); m.lepas(); };
  }, [selesai]);

  return (
    <div className="pm-pelataran" aria-hidden="true">
      <canvas ref={kawat} className="pm-kanvas pm-kawat" />
      <div className="pm-bianglala">
        <div className="pm-putar">
          <img src={RODA.src} alt="" width={RODA.w} height={RODA.h} draggable={false} />
          <Kejar bulat jarak={13} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <i key={i} style={{ '--a': `${i * 45}deg` } as CSSProperties}><b><img src={KABIN.src} alt="" width={KABIN.w} height={KABIN.h} draggable={false} /></b></i>)}
        </div>
        <img className="pm-kaki" src={KAKI.src} alt="" width={KAKI.w} height={KAKI.h} draggable={false} />
      </div>
      <canvas ref={api} className="pm-kanvas" />
      {TENDA.map((t, i) => <img key={i} className={`pm-tenda pm-tenda-${i}`} src={t.src} alt="" width={t.w} height={t.h} draggable={false} />)}
      <div className="pm-lalu">
        {JALAN.map(([n, lama, mula]) => <i key={n} className={n < 3 ? 'pm-ke-kiri' : ''} style={{ '--lama': `${lama}s`, '--mula': `${mula}s` } as CSSProperties}><img src={ORANG[n].src} alt="" width={ORANG[n].w} height={ORANG[n].h} draggable={false} /></i>)}
      </div>
      {[0, 1].map((i) => <i key={i} className={`pm-balon pm-balon-${i}`}><img src={BALON.src} alt="" width={BALON.w} height={BALON.h} draggable={false} /></i>)}
    </div>
  );
}
