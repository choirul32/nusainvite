'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { ALIR, SISIR } from './aset';
import { angkat, desir, sapu, suara } from './bunyi';
import { kartus, siapHuruf } from './kartus';
import { Marmer, type Setelan } from './marmer';
import { jalur, resep } from './resep';

/* Pembuka: tinta mengapung di air dan ikut terseret jari. Setelah cukup, sisir turun, uratnya berbaris,
   nama kedua mempelai hanyut lalu terkumpul, dan lembarnya diangkat dari air. */
const DASAR = resep('aliran', 'nila', 1, 1);
/** Detik: sisir menyapu, nama terkumpul, lembar diangkat. Sama dengan `--t-hadir` di sampul.css. */
const PENUH = { sapu: [0.05, 1.25], nama: [0.95, 2.35], angkat: [3.05, 4.65] } as const;
const RINGKAS = { sapu: [0, 0.6], nama: [0.3, 0.9], angkat: [1.15, 2.2] } as const;

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const m = useRef({ bak: null as Marmer | null, w: 0, h: 0, titik: 1.5, jari: null as { x: number; y: number } | null, jauh: 0, usai: false, lagu: false, bingkai: 0, waktu: 0, disentuh: false, bunyi: 0 });

  const gambar = useCallback((tambah: Partial<Setelan> = {}) => {
    const q = m.current;
    q.bak?.gambar({ ...DASAR, basah: 0.55, waktu: q.waktu, ...tambah });
  }, []);
  const minta = useCallback(() => {
    const q = m.current;
    if (q.bingkai || q.usai) return;
    q.bingkai = requestAnimationFrame(() => { q.bingkai = 0; if (!q.usai) gambar(); });
  }, [gambar]);
  const seret = useCallback((x: number, y: number) => {
    const q = m.current;
    if (!q.jari || !q.bak) return;
    q.bak.tarik(q.jari.x, q.jari.y, x, y, Math.max(34, Math.min(q.w, q.h) * 0.1));
    q.waktu += Math.hypot(x - q.jari.x, y - q.jari.y) / 260;
    q.jari = { x, y };
    minta();
  }, [minta]);

  useEffect(() => {
    const [wadah, k, q] = [air.current, kotak.current, m.current];
    if (!wadah || !k) return;
    /* Kanvasnya dibuat di sini: konteks WebGL yang sudah dilepas tidak bisa dipakai lagi oleh elemen yang sama. */
    const el = document.createElement('canvas');
    let hidup = true;
    let jam: ReturnType<typeof setTimeout> | undefined;
    try { q.bak = new Marmer(el); wadah.append(el); } catch { k.classList.add('tp-cadang'); return; }
    const ukur = () => {
      if (!q.bak || q.usai || (q.w === k.clientWidth && Math.abs(q.h - k.clientHeight) < 90)) return;
      q.w = k.clientWidth; q.h = k.clientHeight; q.titik = Math.min(1.5, window.devicePixelRatio || 1);
      q.bak.ukuran(q.w, q.h, q.titik);
      gambar();
      k.classList.add('tp-siap');
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(k);
    /* Contoh gerakan: satu tarikan kecil sendiri, supaya tamu tahu tintanya bisa diseret. */
    if (!kurangiGerak()) jam = setTimeout(() => {
      const t0 = performance.now();
      const [x, y] = [q.w * 0.2, q.h * 0.2];
      const langkah = (t: number) => {
        const p = (t - t0) / 1500;
        if (!hidup || q.disentuh || q.usai || p > 1) { if (!q.disentuh) q.jari = null; k.classList.remove('tp-contoh'); return; }
        const e = p * p * (3 - 2 * p);
        const [a, b] = [x + q.w * 0.58 * e, y + q.h * (0.2 * e - 0.07 * Math.sin(e * 9))];
        k.style.setProperty('--cx', `${a}px`); k.style.setProperty('--cy', `${b}px`);
        if (q.jari) seret(a, b); else { q.jari = { x: a, y: b }; k.classList.add('tp-contoh'); }
        requestAnimationFrame(langkah);
      };
      requestAnimationFrame(langkah);
    }, 1100);
    return () => { hidup = false; clearTimeout(jam); ro.disconnect(); cancelAnimationFrame(q.bingkai); q.bingkai = 0; q.bak?.lepas(); q.bak = null; q.w = 0; el.remove(); };
  }, [gambar, seret]);

  /* Urutan pembuka digerakkan satu jam yang sama dengan gambar sampul. */
  useEffect(() => {
    if (fase !== 'main') return;
    const [k, q] = [kotak.current, m.current];
    const t = singkat ? RINGKAS : PENUH;
    const bunyi = [setTimeout(sapu, t.sapu[0] * 1000), setTimeout(() => suara.mekar(), t.nama[0] * 1000 + 500), setTimeout(() => { angkat(); getar([10, 60, 18]); }, t.angkat[0] * 1000)];
    if (!q.bak || !k) return () => bunyi.forEach(clearTimeout);
    let bingkai = 0;
    let hidup = true;
    let lambat = 0;
    const [L, T] = [q.w / 100, q.h / 100];
    const arah: [number, number] = [0.55, 0.835];
    const ujung = L * arah[0] + T * arah[1];
    const r = Math.max(0.42, Math.min(0.85, L * 0.14));
    const nama = [...barisNama(d.nama1, 13), '&', ...barisNama(d.nama2, 13)];
    void siapHuruf(nama.join('')).then(() => {
      if (!hidup || !q.bak) return;
      q.bak.tulisan(kartus(q.w, q.h, nama, 0.46).topeng);
      const t0 = performance.now();
      let lalu = t0;
      const langkah = (kini: number) => {
        if (!hidup) return;
        const s = (kini - t0) / 1000;
        /* HP yang berat: kurangi kerapatan sekali saja. */
        if (kini - lalu > 34 && ++lambat === 7) q.bak?.kerapatan(Math.max(0.8, q.titik * 0.62));
        lalu = kini;
        const c = jalur(s, t.sapu[0], t.sapu[1]);
        const n = jalur(s, t.nama[0], t.nama[1]);
        const a = Math.max(0, Math.min(1, (s - t.angkat[0]) / (t.angkat[1] - t.angkat[0])));
        k.style.setProperty('--sapu', String(c));
        q.waktu += 0.012;
        gambar({
          sisir: [{ jenis: 1, jarak: 0.34, tarik: 1.55, tajam: 2.2, goyang: 0.4, sampai: c * (T + 1.1) - 0.3 }],
          basah: 0.55 * (1 - a), muncul: jalur(s, t.nama[0], t.nama[0] + 0.35), larut: 1 - n,
          gulung: a > 0 ? { arah, letak: ujung - (ujung + r * 3.6) * a ** 1.5, jari: r } : null,
        });
        if (a < 1) bingkai = requestAnimationFrame(langkah); else k.style.visibility = 'hidden';
      };
      bingkai = requestAnimationFrame(langkah);
    });
    return () => { hidup = false; cancelAnimationFrame(bingkai); bunyi.forEach(clearTimeout); };
  }, [fase, singkat, gambar, d.nama1, d.nama2]);

  const selesai = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true; q.jari = null; q.disentuh = true;
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (fase !== 'diam' || (e.target as Element).closest('button')) return;
    const r = e.currentTarget.getBoundingClientRect();
    q.disentuh = true; q.jari = { x: e.clientX - r.left, y: e.clientY - r.top };
    kotak.current?.classList.remove('tp-contoh');
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const q = m.current;
    if (!q.jari || !q.disentuh || q.usai) return;
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - r.left, e.clientY - r.top];
    q.jauh += Math.hypot(x - q.jari.x, y - q.jari.y);
    const cukup = Math.min(760, (q.w + q.h) * 0.6);
    kotak.current?.style.setProperty('--maju', String(Math.min(1, q.jauh / cukup)));
    if (q.jauh - q.bunyi > 90) { q.bunyi = q.jauh; desir(); getar(5); }
    if (q.bak) seret(x, y); else q.jari = { x, y };
    if (q.jauh >= cukup) selesai();
  };
  const lepas = () => {
    const q = m.current;
    q.jari = null;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (q.usai && !q.lagu) setTimeout(() => { q.lagu = suara.laguBuka(); }, 0);
  };

  return (
    <div ref={kotak} className="tm-pintu tp-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <div ref={air} className="tp-bak" aria-hidden="true">
        <img src={ALIR.src} alt="" width={ALIR.w} height={ALIR.h} draggable={false} fetchPriority="high" />
      </div>
      <b className="tp-nama-bak" aria-hidden="true"><span>{d.nama1}</span> <span>&amp;</span> <span>{d.nama2}</span></b>
      <img className="tp-sisir" src={SISIR.src} alt="" width={SISIR.w} height={SISIR.h} draggable={false} />
      <i className="tp-ujung" aria-hidden="true" />
      <div className="tp-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Tarik jari Anda di atas tinta. Uratnya ikut mengalir.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={() => { if (kurangiGerak()) mulai(); else selesai(); }}>Sisir tintanya</button>
        </div>
      </div>
    </div>
  );
}
