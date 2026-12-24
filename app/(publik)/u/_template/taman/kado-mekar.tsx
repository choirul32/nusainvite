'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import KadoDasar from '../adat/kado';
import type { Gambar } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';
import type { DataKado } from '../popup-jawa/tipe';

/** Setangkup bunga yang membuka dan menyemburkan kelopak: sekali saat terlihat, lagi saat diketuk atau menyalin. */
export default function KadoMekar({ d, bunga, daun, butir, bunyi }: { d: DataKado; bunga: Gambar[]; daun: Gambar; butir: Butir[]; bunyi: () => void }) {
  const kotak = useRef<HTMLButtonElement>(null);
  const hujan = useRef<KendaliHujan>(null);
  const sembur = (n: number) => {
    const k = kotak.current;
    if (!k) return;
    k.classList.remove('tm-buka'); void k.offsetWidth; k.classList.add('tm-buka');
    hujan.current?.ledak(k.clientWidth / 2 + 40, 190, n, 360, -Math.PI / 2);
  };
  useEffect(() => {
    if (!kotak.current) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); sembur(30); } }, { threshold: 0.7 });
    io.observe(kotak.current);
    return () => io.disconnect();
  }, []);
  return (
    <>
      <button ref={kotak} className="tm-buket" type="button" aria-label="Tebarkan bunga" onClick={() => { sembur(34); bunyi(); }}>
        {[-78, -46, 46, 78, -20, 20].map((r, i) => <img key={r} className="tm-buket-daun" src={daun.src} alt="" style={{ rotate: `${r}deg`, animationDelay: `${i * 40}ms` }} loading="lazy" draggable={false} />)}
        {[[-34, -6, 40], [34, -6, 38], [-19, -30, 40], [20, -31, 42], [0, -46, 36], [0, -6, 50]].map(([x, y, u], i) => <img key={i} className="tm-buket-bunga" src={bunga[i % bunga.length].src} alt="" style={{ left: `${50 + x}%`, top: `${62 + y}%`, width: `${u}%`, animationDelay: `${120 + i * 70}ms` }} loading="lazy" draggable={false} />)}
        <HujanBunga ref={hujan} butir={butir} jumlah={0} turun={[90, 140]} mulai="manual" kelas="tm-buket-hujan" />
      </button>
      <KadoDasar d={d} saatSalin={() => { sembur(34); bunyi(); }} />
    </>
  );
}
