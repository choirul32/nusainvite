'use client';

import { useEffect, useRef, useState } from 'react';
import { usePembuka } from '../adat/akar';
import { useGulir } from '../laris/gulir';
import { kurangiGerak } from '../popup-jawa/gerak';
import { Jeruji } from './jeruji';
import { kisi } from './bunyi';

/** Penunjuk lantai: skala kuningan tipis di tepi kiri. Hanya hiasan, letaknya di luar kolom isi. */
export function Penunjuk() {
  const { fase } = usePembuka();
  const el = useRef<HTMLDivElement>(null);
  const [banyak, setBanyak] = useState(0);
  const selesai = fase === 'selesai';
  useEffect(() => {
    const jarum = el.current?.querySelector<HTMLElement>('b');
    if (!selesai || !jarum || !el.current) return;
    const bagian = [...document.querySelectorAll<HTMLElement>('.me-akar .ad-panggung, .me-akar .me-tingkat')];
    let bingkai = requestAnimationFrame(() => setBanyak(bagian.length));
    let atas: number[] = [];
    const ukur = () => { atas = bagian.map((b) => b.getBoundingClientRect().top + window.scrollY); minta(); };
    const hitung = () => {
      bingkai = 0;
      const y = window.scrollY + window.innerHeight * 0.45;
      let i = atas.length - 1;
      while (i > 0 && atas[i] > y) i--;
      const lanjut = atas[i + 1] ?? document.documentElement.scrollHeight;
      const p = (i + Math.min(1, Math.max(0, (y - atas[i]) / Math.max(1, lanjut - atas[i])))) / atas.length;
      jarum.style.transform = `translate3d(0,${(p * (el.current?.clientHeight ?? 0)).toFixed(1)}px,0)`;
    };
    const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(hitung); };
    const ro = new ResizeObserver(ukur);
    bagian.forEach((b) => ro.observe(b));
    window.addEventListener('scroll', minta, { passive: true });
    return () => { cancelAnimationFrame(bingkai); ro.disconnect(); window.removeEventListener('scroll', minta); };
  }, [selesai]);
  return <div ref={el} className={`me-penunjuk${selesai ? ' me-tampil' : ''}`} aria-hidden="true">{Array.from({ length: banyak + 1 }, (_, i) => <i key={i} />)}<b /></div>;
}

/** Kisi lift di lobi: tertutup saat bagian penutup datang, lalu terlipat ke samping. */
export function Gerbang() {
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const k = useRef<{ j: Jeruji | null; sudah: boolean }>({ j: null, sudah: false });
  useEffect(() => {
    const [el, q] = [kanvas.current, k.current];
    if (!el || kurangiGerak()) return;
    q.j = new Jeruji(el, q.sudah ? 0 : 1);
    return () => { q.j?.henti(); q.j = null; };
  }, []);
  const [gambar] = useState(() => (p: number, el: HTMLElement) => {
    const q = k.current;
    if (q.sudah || !q.j || p * (window.innerHeight + el.offsetHeight) < window.innerHeight * 0.42) return;
    q.sudah = true; kisi(); q.j.menuju(0, 1100);
  });
  useGulir(kotak, gambar);
  return <div ref={kotak} className="me-gerbang" aria-hidden="true"><canvas ref={kanvas} /></div>;
}
