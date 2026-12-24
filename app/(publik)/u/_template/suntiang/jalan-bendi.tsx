'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Rumpun, { type Helai } from '../adat/rumpun';
import { kurangiGerak } from '../popup-jawa/gerak';
import type { DataKisah } from '../popup-jawa/tipe';
import { BENDI, BUKIT, DEPAN, RODA_BESAR, RODA_KECIL } from './aset';

/* Kisah sebagai perjalanan bendi: adegan menempel di layar selama digulir, bukit bergeser, roda berputar
   menurut jarak, dan momen berganti satu per satu. Bila teks terlalu panjang untuk layar tamu, momennya
   ditampilkan berurutan biasa (kelas mn-datar). */

const BINTANG = Array.from({ length: 13 }, (_, i) => ({
  '--x': `${(i * 31 + 7) % 94}%`, '--y': `${(i * 47 + 4) % 86}%`, '--u': `${11 + ((i * 5) % 4) * 4}px`, '--lama': `${1.8 + ((i * 7) % 20) / 10}s`, '--fase': `${-((i * 13) % 30) / 10}s`,
}) as CSSProperties);
const SEMAK: Helai[] = DEPAN.filter((_, i) => i !== 0 && i !== 1);

export default function JalanBendi({ kisah }: { kisah: DataKisah[] }) {
  const kotak = useRef<HTMLDivElement>(null);
  const [ke, setKe] = useState(0);
  const [datar, setDatar] = useState(false);

  useEffect(() => {
    const k = kotak.current;
    if (!k) return;
    const cari = <T extends Element>(s: string) => k.querySelector<T>(s);
    const [bukit, aspal, semak, bendi] = [cari<HTMLElement>('.mn-latar-bukit'), cari<HTMLElement>('.mn-aspal'), cari<HTMLElement>('.mn-semak'), cari<HTMLElement>('.mn-bendi')];
    const roda = k.querySelectorAll<HTMLElement>('.mn-roda');
    if (!bukit || !aspal || !semak || !bendi) return;
    let bingkai = 0;
    let terlihat = false;

    const periksa = () => {
      /* Ruang kartu = layar dikurangi adegan bukit (43%) dan judul. */
      const ruang = window.innerHeight * 0.57 - (cari<HTMLElement>('.ad-judul')?.offsetHeight ?? 0);
      const panjang = [...k.querySelectorAll<HTMLElement>('.mn-momen li:not(.mn-langit)')].some((x) => {
        const [a, b] = [x.firstElementChild, x.lastElementChild].map((e) => e?.getBoundingClientRect());
        return a && b ? b.bottom - a.top > ruang * 0.9 : false;
      });
      setDatar(kurangiGerak() || window.innerHeight < 540 || panjang);
    };
    const gerak = () => {
      bingkai = 0;
      const b = k.getBoundingClientRect();
      const ruang = b.height - window.innerHeight;
      const p = ruang > 40 ? Math.min(1, Math.max(0, -b.top / ruang)) : 0.5;
      const geser = p * Math.max(0, bukit.offsetWidth - k.clientWidth);
      const tanah = geser * 1.9;
      bukit.style.transform = `translateX(${-geser}px)`;
      aspal.style.backgroundPositionX = `${-tanah}px`;
      semak.style.transform = `translateX(${-((tanah * 1.35) % (k.clientWidth * 1.3))}px)`;
      const L = bendi.offsetWidth;
      const x = (k.clientWidth - L) * (0.12 + p * 0.72);
      bendi.style.transform = `translate(${x}px, ${Math.sin(tanah / 17) * 1.6}px) rotate(${Math.sin(tanah / 23) * 0.5}deg)`;
      roda.forEach((r) => { r.style.transform = `rotate(${((tanah + x) / (r.offsetWidth / 2)) * 57.3}deg)`; });
      setKe(Math.min(kisah.length - 1, Math.floor(p * kisah.length * 0.999)));
    };
    const saat = () => { if (terlihat && !bingkai) bingkai = requestAnimationFrame(gerak); };
    const io = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; saat(); });
    const ro = new ResizeObserver(() => { periksa(); terlihat = true; saat(); });
    io.observe(k); ro.observe(k);
    window.addEventListener('scroll', saat, { passive: true });
    return () => { io.disconnect(); ro.disconnect(); window.removeEventListener('scroll', saat); cancelAnimationFrame(bingkai); };
  }, [kisah.length]);

  return (
    <div ref={kotak} className={`mn-jalan${datar ? ' mn-datar' : ''}`} style={{ '--banyak': kisah.length } as CSSProperties}>
      <div className="mn-layar">
        <h2 className="ad-judul">Kisah kami</h2>
        <ol className="mn-momen">
          <li className="mn-langit" aria-hidden="true">{BINTANG.map((s, i) => <img key={i} className="mn-bintang" src="/suntiang/bintang.webp" alt="" width={170} height={162} loading="lazy" draggable={false} style={s} />)}</li>
          {kisah.map((m, i) => (
            <li key={i} className={i === ke ? 'mn-kini' : i < ke ? 'mn-lewat' : undefined}>
              {m.tahun ? <p className="mn-emas mn-tahun">{m.tahun}</p> : null}
              <h3>{m.judul}</h3>
              {m.teks ? <p>{m.teks}</p> : null}
            </li>
          ))}
        </ol>
        <div className="mn-alam" aria-hidden="true">
          <img className="mn-latar-bukit" src={BUKIT.src} alt="" width={BUKIT.w} height={BUKIT.h} loading="lazy" draggable={false} />
          <div className="mn-aspal" />
          <div className="mn-bendi">
            <img className="mn-roda mn-roda-besar" src={RODA_BESAR.src} alt="" width={RODA_BESAR.w} height={RODA_BESAR.h} loading="lazy" draggable={false} />
            <img className="mn-roda mn-roda-kecil" src={RODA_KECIL.src} alt="" width={RODA_KECIL.w} height={RODA_KECIL.h} loading="lazy" draggable={false} />
            <img src={BENDI.src} alt="" width={BENDI.w} height={BENDI.h} loading="lazy" draggable={false} />
          </div>
          <div className="mn-semak"><Rumpun helai={SEMAK} kelas="mn-tepi-1" /><Rumpun helai={SEMAK} kelas="mn-tepi-2" /></div>
        </div>
      </div>
    </div>
  );
}
