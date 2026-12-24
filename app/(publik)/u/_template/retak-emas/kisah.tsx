'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type CSSProperties } from 'react';
import { useGulir } from '../laris/gulir';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataKisah } from '../popup-jawa/tipe';
import { UBIN } from './aset';
import { kerapatan } from './cetak';
import { lukisCelah, lukisEmas } from './glasir';
import { garisLewat, panjangGaris, type Jalur, type Titik } from './retak';

/** Kisah: satu retak merambat turun mengikuti guliran dan emas mengisinya; tiap momen sekeping ubin di cabangnya. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  const el = useRef<HTMLOListElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const m = useRef({ jalur: [] as Jalur[], total: 1, l: 0, t: 0, p: 0, batas: [] as number[] });

  const lukis = useCallback(() => {
    const [q, k] = [m.current, kanvas.current];
    const c = k?.getContext('2d');
    if (!k || !c || !q.l) return;
    const D = kerapatan();
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.width, k.height); c.setTransform(D, 0, 0, D, 0, 0);
    lukisCelah(c, q.jalur, 2);
    lukisEmas(c, q.jalur, q.p * q.total, { lebar: 8, w: q.l, h: q.t });
    el.current?.querySelectorAll('li').forEach((li, i) => li.classList.toggle('re-nyala', q.p * q.total >= q.batas[i]));
  }, []);

  useEffect(() => {
    const [o, k] = [el.current, kanvas.current];
    if (!o || !k) return;
    const ukur = () => {
      const q = m.current;
      const [l, t] = [o.offsetWidth, o.offsetHeight];
      if (Math.abs(l - q.l) < 2 && Math.abs(t - q.t) < 2) return;
      q.l = l; q.t = t;
      const D = kerapatan();
      k.width = Math.round(l * D); k.height = Math.round(t * D);
      const li = [...o.querySelectorAll('li')];
      const pokok: Titik[] = [[l * 0.52, -34]];
      li.forEach((x, i) => { const s = i % 2 ? -1 : 1; pokok.push([l * (0.5 - s * 0.03), x.offsetTop + 6], [l * (0.5 + s * 0.02), x.offsetTop + x.offsetHeight * 0.5], [l * (0.5 - s * 0.045), x.offsetTop + x.offsetHeight * 0.86]); });
      pokok.push([l * 0.49, t + 40]);
      const batang = garisLewat(pokok, 3);
      const total = panjangGaris(batang);
      const jalur: Jalur[] = [{ t: batang, mulai: 0, panjang: total }];
      q.batas = [];
      li.forEach((x, i) => {
        /* Cabang dari batang ke ubinnya, ditambah retak rambut ke arah tulisan. */
        const s = i % 2 ? 1 : -1;
        const y = x.offsetTop + x.offsetHeight * 0.5;
        const n = batang.findIndex((v) => v[1] >= y);
        const asal = batang[Math.max(0, n)];
        const mulai = panjangGaris(batang.slice(0, n + 1));
        for (const [a, b, u] of [[s * 0.1, -26, 1], [s * 0.13, 34, 1], [-s * 0.028, 30, 0.8]] as const) { const c = garisLewat([asal, [asal[0] + a * l * 0.5, asal[1] + b * 0.7 * u], [asal[0] + a * l, asal[1] + b * u]], i); jalur.push({ t: c, mulai, panjang: panjangGaris(c) }); }
        q.batas.push(mulai);
      });
      q.jalur = jalur; q.total = total;
      lukis();
    };
    const ro = new ResizeObserver(ukur);
    ro.observe(o);
    return () => ro.disconnect();
  }, [lukis]);
  const ikuti = useCallback((p: number, x: HTMLElement) => {
    /* Ujung emas dijaga di sekitar dua pertiga layar. */
    const t = window.innerHeight; const h = x.offsetHeight;
    m.current.p = kurangiGerak() ? 1 : Math.max(0, Math.min(1, (p * (t + h) - t * 0.34) / h));
    lukis();
  }, [lukis]);
  useGulir(el, ikuti);
  return (
    <ol ref={el} className="re-kisah">
      <canvas ref={kanvas} aria-hidden="true" />
      {kisah.map((k, i) => {
        const u = UBIN[i % UBIN.length];
        return (
          <li key={i} className={i % 2 ? 're-kanan' : undefined}>
            <span className="re-ubin" style={{ '--k': i % 3 } as CSSProperties}><img src={u.src} alt="" width={u.w} height={u.h} loading="lazy" draggable={false} /></span>
            <div>{k.tahun ? <p className="re-tahun">{k.tahun}</p> : null}<h3>{k.judul}</h3>{k.teks ? <p>{k.teks}</p> : null}</div>
          </li>
        );
      })}
    </ol>
  );
}
