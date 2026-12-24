'use client';

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { denting, suara } from './bunyi';
import { Kunang } from './kunang';
import Mekar from './mekar';

/* Pembuka: kunang-kunang yang tersentuh jari terbang ke kuncup wijayakusuma. Cahayanya membuka bunga itu;
   setelah cukup banyak, bunganya mekar penuh dan taman menyala. */
const PERLU = 15;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const bunga = useRef<HTMLDivElement>(null);
  const mesin = useRef<Kunang | null>(null);
  const k = useRef({ tiba: 0, usai: false, lagu: false, jam: [] as ReturnType<typeof setTimeout>[] });

  const tiba = useCallback(() => {
    const b = k.current;
    b.tiba += 1;
    denting(b.tiba); getar(5);
    bunga.current?.style.setProperty('--mekar', String(Math.min(1, b.tiba / PERLU)));
    if (b.tiba >= PERLU && !b.usai) { b.usai = true; b.jam.push(setTimeout(() => { b.lagu = suara.laguBuka(); mulai(); }, 420)); }
  }, [mulai]);

  useEffect(() => {
    const [el, r, b] = [kanvas.current, bunga.current, k.current];
    if (!el || !r || kurangiGerak()) return;
    const m = new Kunang(el, { n: 34, atas: 0.36, bawah: 0.95, saatTiba: tiba });
    mesin.current = m;
    const letak = () => { const q = r.getBoundingClientRect(); const w = el.getBoundingClientRect(); m.sasaran = { x: q.left - w.left + q.width / 2, y: q.top - w.top + q.height / 2 }; };
    letak();
    window.addEventListener('resize', letak);
    return () => { m.lepas(); mesin.current = null; window.removeEventListener('resize', letak); b.jam.forEach(clearTimeout); };
  }, [tiba]);

  const sapu = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('button')) return;
    const r = e.currentTarget.getBoundingClientRect();
    mesin.current?.panggil(e.clientX - r.left, e.clientY - r.top, 52);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    for (let i = 0; i < PERLU; i++) k.current.jam.push(setTimeout(() => mesin.current?.panggilSatu(), i * 90));
  };

  return (
    <div ref={kotak} className="tm-pintu tw-pintu" onPointerDown={sapu} onPointerMove={sapu} onPointerUp={() => { const b = k.current; if (b.usai && !b.lagu) setTimeout(() => { b.lagu = suara.laguBuka(); }, 0); }}>
      <div className="tm-sapa tw-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>Sentuh kunang-kunangnya. Cahayanya membuka wijayakusuma.</p>
        <button className="ad-tombol" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Panggil semuanya</button>
      </div>
      <div ref={bunga} className="tw-pusat"><Mekar /></div>
      <canvas ref={kanvas} className="tw-kunang" aria-hidden="true" />
    </div>
  );
}
