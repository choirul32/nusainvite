'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import HujanBunga, { type KendaliHujan } from '../adat/hujan-bunga';
import Rumpun, { type Helai } from '../adat/rumpun';
import type { Butir } from '../adat/taburan';

/** Potret berbingkai bunga. Diketuk, bunganya mekar ulang dan kelopaknya tersembur. */
export default function Potret({ helai, butir, bunyi, nama, children }: { helai: Helai[]; butir: Butir[]; bunyi: () => void; nama: string; children: ReactNode }) {
  const kotak = useRef<HTMLButtonElement>(null);
  const hujan = useRef<KendaliHujan>(null);
  const [ulang, setUlang] = useState(0);
  useEffect(() => {
    if (!kotak.current) return;
    const io = new IntersectionObserver(([e]) => e.target.classList.toggle('tm-lihat', e.isIntersecting));
    io.observe(kotak.current);
    return () => io.disconnect();
  }, []);
  const mekar = () => {
    const k = kotak.current;
    setUlang((n) => n + 1);
    bunyi();
    if (k) for (const [x, y] of [[0.12, 0.2], [0.88, 0.2], [0.5, 0.9]]) hujan.current?.ledak(60 + k.clientWidth * x, 60 + k.clientHeight * y, 12, 230);
  };
  return (
    <button ref={kotak} className="tm-potret" type="button" onClick={mekar} aria-label={`Mekarkan bunga di potret ${nama}`}>
      <div className="tm-foto">{children}</div>
      <Rumpun key={ulang} helai={helai} kelas="tm-cincin" jeda={ulang ? 18 : 30} mulai={ulang ? 0 : 250} />
      <HujanBunga ref={hujan} butir={butir} jumlah={0} turun={[80, 130]} mulai="manual" kelas="tm-semburan" />
    </button>
  );
}
