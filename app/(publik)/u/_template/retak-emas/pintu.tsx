'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { bidangSampul, EMAS, LEBIH, MOTIF_SAMPUL } from './bidang';
import { angkat, denting, menyala, rapat, suara } from './bunyi';
import { Lempeng } from './panel';
import { Rakit } from './rakit';
import { acak } from './retak';

/* Pembuka: keping porselen berserakan di atas kain. Tamu menyeret atau mengetuk keping mana pun; tiap yang
   menempel mengalirkan emas. Setelah tiga keping, sisanya merapat sendiri dan bidangnya menjadi sampul. */
const CUKUP = 3;
const AWAL = 2;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kanvas = useRef<HTMLCanvasElement>(null);
  const rakit = useRef<Rakit | null>(null);
  const m = useRef({ usai: false, lagu: false, sudah: 0, jam: [] as ReturnType<typeof setTimeout>[] });
  const [siap, setSiap] = useState(false);

  const satukan = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true;
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  useEffect(() => {
    const el = kanvas.current;
    if (!el) return;
    const q = m.current;
    const r = new Rakit(el, {
      motif: MOTIF_SAMPUL, magnet: 125,
      susun: (l, t) => {
        const { p, resep, tengah } = bidangSampul(l, t);
        const [cx, cy] = [(l + LEBIH * 2) / 2, (t + LEBIH * 2) * 0.4];
        /* Dua keping di tengah sudah tersambung, sebagai contoh. */
        const dekat = p.keping.map((k, i) => ({ i, d: Math.hypot(k.x - cx, k.y - cy) + (tengah(k) ? 0 : 999) })).sort((a, b) => a.d - b.d).slice(0, AWAL).map((x) => x.i);
        const a = acak(8);
        const besar = Math.min(l, t);
        return {
          p, resep, geser: [-LEBIH, -LEBIH], tebal: 9, emas: EMAS,
          sebar: (k, i) => {
            const [u, v, w] = [a(), a(), a()];
            if (dekat.includes(i)) return null;
            const s = Math.hypot(k.x - cx, k.y - cy) || 1;
            const jauh = besar * 0.1 + s * 0.2;
            return { x: ((k.x - cx) / s) * jauh + (u - 0.5) * 30, y: ((k.y - cy) / s) * jauh + (v - 0.5) * 30, r: (w - 0.5) * 0.62 };
          },
        };
      },
      siap: () => setSiap(true), saatAngkat: angkat,
      saatPas: () => {
        if (q.usai) return;
        denting(q.sudah); getar([8, 30, 10]); q.sudah++;
        if (q.sudah >= CUKUP) q.jam.push(setTimeout(satukan, 420));
      },
    });
    rakit.current = r;
    return () => { r.henti(); q.jam.forEach(clearTimeout); };
  }, [satukan]);

  useEffect(() => {
    if (fase !== 'main') return;
    const r = rakit.current;
    r?.semua(singkat ? 0.2 : 0.62); rapat();
    m.current.jam.push(setTimeout(() => { r?.nyalakan(singkat ? 700 : 1300); menyala(); getar([12, 40, 24]); }, singkat ? 500 : 1150));
  }, [fase, singkat]);

  const di = (e: PointerEvent<HTMLElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || m.current.usai || (e.target as Element).closest('.re-sapa')) return;
    if (rakit.current?.tekan(...di(e))) e.currentTarget.setPointerCapture(e.pointerId);
  };
  const lepas = () => {
    rakit.current?.lepas();
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (m.current.usai && !m.current.lagu) setTimeout(() => { m.current.lagu = suara.laguBuka(); }, 0);
  };
  return (
    <div className={`tm-pintu re-pintu${siap ? ' re-siap' : ''}`} onPointerDown={tekan} onPointerMove={(e) => rakit.current?.geser(...di(e))} onPointerUp={lepas} onPointerCancel={lepas}>
      <canvas ref={kanvas} aria-hidden="true" />
      <Lempeng benih={3} kelas="re-sapa" pojok={[['ka', 'koral'], ['kib', 'sulur']]} besar={62}>
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Geser kepingnya sampai menempel. Dua yang berbeda, disatukan dengan emas.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={() => { if (kurangiGerak()) mulai(); else satukan(); }}>Satukan kepingnya</button>
        </div>
      </Lempeng>
    </div>
  );
}
