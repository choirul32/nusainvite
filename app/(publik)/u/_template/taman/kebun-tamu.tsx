'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { Kebun, type WarnaKebun } from './mesin-kebun';

/* Bagian "kebun tamu": tamu mengetuk atau menyapu untuk menanam. Usapan tegak tetap menggulir halaman. */
type Props = { bunga: string[]; kupu?: string[]; warna: WarnaKebun; ajakan: string; bunyi: (i: number) => void };
const TANPA: string[] = [];

export default function KebunTamu({ bunga, kupu = TANPA, warna, ajakan, bunyi }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<Kebun | null>(null);
  const jejak = useRef<{ x: number; y: number } | null>(null);
  const opsi = useRef({ bunga, kupu, warna });
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!kanvas.current) return;
    const o = opsi.current;
    const m = new Kebun(kanvas.current, o.bunga, o.kupu, o.warna, kurangiGerak());
    mesin.current = m;
    return () => { m.lepas(); mesin.current = null; };
  }, []);

  const tanam = (e: PointerEvent<HTMLCanvasElement>) => {
    const k = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - k.left, e.clientY - k.top];
    if (jejak.current && Math.hypot(x - jejak.current.x, y - jejak.current.y) < 36) return;
    jejak.current = { x, y };
    mesin.current?.tanam(x, y);
    setN((i) => i + 1);
    bunyi(n); getar(6);
  };

  return (
    <>
      <p className="ad-pengantar ad-m">{ajakan}</p>
      <canvas ref={kanvas} className="tm-kebun" role="img" aria-label={`Kebun dengan ${n} bunga yang Anda tanam`} onPointerDown={(e) => { jejak.current = null; tanam(e); }} onPointerMove={(e) => { if (jejak.current && (e.buttons || e.pointerType === 'touch')) tanam(e); }} onPointerUp={() => { jejak.current = null; }} onPointerCancel={() => { jejak.current = null; }} />
      <div className="tm-tanam">
        <p aria-live="polite">{n === 0 ? 'Belum ada bunga.' : `${n} bunga Anda sudah mekar.`}</p>
        <button className="ad-tombol ad-utama" type="button" onClick={() => { mesin.current?.acak(5); setN((i) => i + 5); [0, 1, 2, 3, 4].forEach((i) => setTimeout(() => bunyi(n + i), i * 110)); }}>Tanam lima bunga</button>
      </div>
    </>
  );
}
