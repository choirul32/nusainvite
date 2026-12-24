'use client';

import { useEffect, useRef } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { useGulir } from '../laris/gulir';
import { cetak } from './percetakan';
import { resep } from './resep';

const geser = (p: number, el: HTMLElement) => el.style.setProperty('--geser', p.toFixed(3));

/** Angka yang digunting dari kertas marmer. Uratnya bergeser saat halaman digulir. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  const ref = useRef<HTMLDivElement>(null);
  useGulir(ref, geser);
  const tiba = sudahTiba(sisa);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let url = '';
    let batal = () => {};
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      const k = document.createElement('canvas');
      batal = cetak(k, 420, 560, resep('bulu', 'pekat', 3, 0.72), (ada) => {
        if (ada) k.toBlob((b) => { if (!b) return; url = URL.createObjectURL(b); el.style.setProperty('--marmer', `url(${url})`); el.classList.add('tp-siap'); }, 'image/jpeg', 0.86);
      });
    }, { rootMargin: '80% 0px' });
    io.observe(el);
    return () => { io.disconnect(); batal(); if (url) URL.revokeObjectURL(url); };
  }, [tiba]);
  if (tiba) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <div className="tp-lembar tp-hitung ad-m">
      <h2 className="ad-judul">Menuju {label}</h2>
      <div ref={ref} role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <p className="tp-hari"><b>{sisa ? sisa.hari : '--'}</b><span>hari lagi</span></p>
        <ul>{kecil.map(([t, n]) => <li key={n}><b>{t}</b><span>{n}</span></li>)}</ul>
      </div>
    </div>
  );
}
