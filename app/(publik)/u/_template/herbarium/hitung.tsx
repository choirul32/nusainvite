'use client';

import { useEffect, useRef, useState } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { kerapatan, napas } from '../laris/antre';
import { sebarTeks, serpih, tabur } from './huruf';
import Kartu from './kartu';

/* Angka dari bunga pres. Tiap angka dirangkai sekali per ukuran, lalu tinggal ditempel. */
const LEBAR = 0.68;
const jadi = new Map<string, HTMLCanvasElement>();
function rangkai(angka: string, px: number, im: HTMLImageElement, s: number): void {
  const kunci = `${angka}:${px}`;
  if (jadi.has(kunci)) return;
  const [l, t] = [px * LEBAR, px];
  const k = document.createElement('canvas'); k.width = Math.round(l * s); k.height = Math.round(t * s);
  const c = k.getContext('2d');
  if (!c) return;
  const tulis = (d: CanvasRenderingContext2D) => { d.font = `400 ${px}px 'HB Vidaloka', Georgia, serif`; d.textAlign = 'center'; d.textBaseline = 'alphabetic'; d.fillText(angka, l / 2, t * 0.86); };
  c.scale(s, s); c.fillStyle = '#2f3a55'; c.strokeStyle = '#2f3a55'; c.lineWidth = px * 0.03; c.lineJoin = 'round'; tulis(c);
  c.strokeText(angka, l / 2, t * 0.86);
  for (const b of sebarTeks(tulis, l, t, Math.max(2.8, px * 0.066), 3 + Number(angka))) tabur(c, im, b.k, b.x, b.y, Math.max(6.5, px * 0.17) * b.u, b.r, s);
  jadi.set(kunci, k);
}

function Angka({ t, px, siap }: { t: string; px: number; siap: boolean }) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const k = el.current; const c = k?.getContext('2d');
    if (!k || !c || !siap) return;
    const s = kerapatan(); const l = Math.round(px * LEBAR * s);
    k.width = l * t.length; k.height = Math.round(px * s);
    [...t].forEach((x, i) => { const g = jadi.get(`${x}:${px}`); if (g) c.drawImage(g, i * l, 0); });
  }, [t, px, siap]);
  return <span className="hb-angka" aria-hidden="true" style={{ fontSize: px }}>{siap ? <canvas ref={el} style={{ width: px * LEBAR * t.length, height: px }} /> : t}</span>;
}

export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  const el = useRef<HTMLDivElement>(null);
  const [siap, setSiap] = useState(false);
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    let ada = true;
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      void (async () => {
        await document.fonts?.load("400 60px 'HB Vidaloka'").catch(() => null);
        const im = await serpih();
        for (const px of [124, 52]) for (let a = 0; a < 10; a++) { await napas(); if (!ada) return; rangkai(String(a), px, im, kerapatan()); }
        if (ada) setSiap(true);
      })().catch(() => {});
    }, { rootMargin: '120% 0px' });
    io.observe(x);
    return () => { ada = false; io.disconnect(); };
  }, []);
  if (sudahTiba(sisa)) return <Kartu pasang="peniti"><p className="hb-tiba-hari">Hari bahagia sudah tiba</p></Kartu>;
  const nyala = siap && sisa !== null;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <Kartu pasang="peniti" kelas="hb-hitung" tangkai={['renda', 'delfin']}>
      <div ref={el} role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <div className="hb-hari"><Angka t={sisa ? String(sisa.hari) : '--'} px={124} siap={nyala} /><p>hari lagi</p></div>
        <ul>{kecil.map(([t, nama]) => <li key={nama}><Angka t={t} px={52} siap={nyala} /><span>{nama}</span></li>)}</ul>
      </div>
    </Kartu>
  );
}
