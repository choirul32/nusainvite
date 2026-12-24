'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { BEBEK } from './aset';
import { ding, kejutan, kwek, suara } from './bunyi';

const MUAT = 7;
const PUTAR = Math.PI * 2;

/** Pancing bebek: tiap doa seekor bebek yang mengapung melingkar. Yang terkail terangkat dan doanya terbaca. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const kolam = useRef<HTMLDivElement>(null);
  const kail = useRef<HTMLElement>(null);
  const kena = useRef(-1);
  const sudut = useRef(0);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda kini mengapung di kolam kami.', () => { setHalaman(0); kejutan(); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const n = tampil.length;
  const ke = u.aktif ? tampil.findIndex((x) => x.id === u.aktif?.id) : -1;

  useEffect(() => {
    const [el, k] = [kolam.current, kail.current];
    if (!el || !k || !n) return;
    const bebek = [...el.querySelectorAll<HTMLElement>('.pm-bebek')];
    const angkat = bebek.map(() => 0);
    const diam = kurangiGerak();
    let [bingkai, lalu] = [0, 0];
    const gambar = (dt: number) => {
      const [W, H] = [el.clientWidth, el.clientHeight];
      let tinggi = 0;
      bebek.forEach((b, i) => {
        const a = sudut.current + (i / n) * PUTAR;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        angkat[i] += ((i === kena.current ? 1 : 0) - angkat[i]) * (diam ? 1 : 1 - Math.exp(-dt * 5));
        const v = angkat[i];
        const x = (W / 2 + c * W * 0.37) * (1 - v) + (W / 2) * v;
        const y = (H * 0.6 + s * H * 0.21 + Math.sin(sudut.current * 9 + i * 2) * 3) * (1 - v) + H * 0.3 * v;
        const z = (0.74 + 0.1 * (s + 1)) * (1 - v) + 1.16 * v;
        const arah = Math.max(-1, Math.min(1, s * 4 || 0.01)) * (1 - v) + v;
        b.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%,-50%) scale(${z * arah},${z}) rotate(${Math.sin(sudut.current * 14 + i) * (2 + v * 5)}deg)`;
        b.style.zIndex = String(v > 0.1 ? 60 : 10 + Math.round(s * 10));
        if (v > tinggi) { tinggi = v; k.style.transform = `translate3d(${x - b.offsetWidth * 0.13 * z}px,${y - H - b.offsetHeight * z * 0.42}px,0)`; }
      });
      k.style.opacity = String(Math.min(1, tinggi * 3));
    };
    const langkah = (kini: number) => {
      const dt = Math.min(0.05, (kini - lalu) / 1000);
      lalu = kini; sudut.current += dt * 0.2;
      gambar(dt);
      bingkai = requestAnimationFrame(langkah);
    };
    const io = new IntersectionObserver((e) => { cancelAnimationFrame(bingkai); if (e[e.length - 1].isIntersecting && !diam) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } });
    const ro = new ResizeObserver(() => gambar(0.016));
    /* Tanpa gerak, kolam digambar ulang hanya saat bebek yang dipilih berganti. */
    const sekali = () => gambar(1);
    if (diam) el.addEventListener('pm-kena', sekali);
    io.observe(el); ro.observe(el);
    return () => { cancelAnimationFrame(bingkai); io.disconnect(); ro.disconnect(); el.removeEventListener('pm-kena', sekali); };
  }, [n, halaman]);
  useEffect(() => { kena.current = ke; kolam.current?.dispatchEvent(new Event('pm-kena')); }, [ke]);

  const tangkap = (i: number) => { u.setPilih(tampil[i].id); kwek(); ding(i % 5); getar(10); };
  const pancing = () => tangkap(ke < 0 ? n >> 1 : (ke + 1) % n);
  return (
    <>
      <div ref={kolam} className="pm-kolam tm-tanpa-ketuk">
        <i className="pm-riak" aria-hidden="true" />
        <i ref={kail} className="pm-kail" aria-hidden="true" />
        <ul>
          {tampil.map((x, i) => <li key={x.id} className="pm-bebek"><button type="button" aria-pressed={x.id === u.aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => tangkap(i)}><img src={BEBEK[i % 3].src} alt="" width={BEBEK[i % 3].w} height={BEBEK[i % 3].h} loading="lazy" draggable={false} /></button></li>)}
        </ul>
      </div>
      <div className="pm-surat"><BacaDoa u={u} /></div>
      <div className="ad-baris pm-tengahkan">
        {n > 1 ? <button className="ad-tombol" type="button" onClick={pancing}>Turunkan kail</button> : null}
        {banyak > 1 ? <button className="ad-tombol" type="button" onClick={() => { setHalaman((h) => h + 1); suara.mekar(); }}>Bebek berikutnya</button> : null}
      </div>
      <IsianUcapan u={u} tombol="Apungkan doa" />
    </>
  );
}
