'use client';

import { useEffect, useRef } from 'react';
import { cetak } from './percetakan';
import { resep, type NamaPalet, type NamaPola } from './resep';

type Props = { pola: NamaPola; palet: NamaPalet; benih?: number; /** Perbesaran pola. */ besar?: number; kelas?: string };

/** Selembar kertas marmer seukuran kotaknya. Dicetak saat hampir terlihat; tanpa WebGL memakai gambar cadangan. */
export default function Kertas({ pola, palet, benih = 1, besar = 1, kelas = '' }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let [w, h, dekat] = [0, 0, false];
    let batal = () => {};
    let jam: ReturnType<typeof setTimeout> | undefined;
    const buat = () => {
      const [a, b] = [el.offsetWidth, el.offsetHeight];
      if (!dekat || !a || !b || (Math.abs(a - w) < 3 && Math.abs(b - h) < Math.max(6, h * 0.04))) return;
      w = a; h = b;
      batal();
      batal = cetak(el, a, b, resep(pola, palet, benih, besar), (ada) => { el.classList.add(ada ? 'tp-tercetak' : 'tp-cadang'); });
    };
    const io = new IntersectionObserver((e) => { dekat = e[e.length - 1].isIntersecting; buat(); }, { rootMargin: '80% 0px' });
    const ro = new ResizeObserver(() => { clearTimeout(jam); jam = setTimeout(buat, 180); });
    io.observe(el); ro.observe(el);
    return () => { io.disconnect(); ro.disconnect(); clearTimeout(jam); batal(); };
  }, [pola, palet, benih, besar]);
  return <canvas ref={ref} className={`tp-kertas ${kelas}`} aria-hidden="true" />;
}
