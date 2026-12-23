'use client';

import { useEffect, useRef, type PointerEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { suaraKeresek, suaraLepas } from './bunyi';

/* Plastik pembungkus majalah. Tamu menarik pita sobek ke kanan; plastik terbelah lalu terlepas.
   Mengetuk pita (atau Enter) menyobeknya otomatis. */

type Props = { lepas: boolean; onSuara: () => void; onLepas: () => void };

const CUKUP = 0.72;

export default function Segel({ lepas, onSuara, onLepas }: Props) {
  const akar = useRef<HTMLDivElement>(null);
  const tarik = useRef<{ x: number; geser: number; terakhir: number } | null>(null);
  const posisi = useRef(0);
  const bingkai = useRef(0);

  useEffect(() => () => cancelAnimationFrame(bingkai.current), []);

  const taruh = (s: number) => {
    posisi.current = Math.min(1, Math.max(0, s));
    akar.current?.style.setProperty('--s', String(posisi.current));
  };
  const jalan = (tujuan: number, lama: number, usai?: () => void) => {
    cancelAnimationFrame(bingkai.current);
    const awal = posisi.current;
    const mulai = performance.now();
    let bunyi = 0;
    const langkah = (t: number) => {
      const u = Math.min(1, (t - mulai) / lama);
      taruh(awal + (tujuan - awal) * (1 - (1 - u) ** 2));
      if (usai && t - bunyi > 55) { bunyi = t; suaraKeresek(); }
      if (u < 1) bingkai.current = requestAnimationFrame(langkah);
      else usai?.();
    };
    bingkai.current = requestAnimationFrame(langkah);
  };
  const selesai = () => {
    suaraLepas();
    getar([12, 40, 20]);
    onLepas();
  };
  const sobekSendiri = () => {
    onSuara();
    if (kurangiGerak()) { taruh(1); selesai(); return; }
    jalan(1, 850 * (1 - posisi.current) + 80, selesai);
  };

  const turun = (e: PointerEvent<HTMLButtonElement>) => {
    if (lepas) return;
    cancelAnimationFrame(bingkai.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    tarik.current = { x: e.clientX, geser: 0, terakhir: posisi.current };
  };
  const gerak = (e: PointerEvent<HTMLButtonElement>) => {
    const t = tarik.current;
    if (!t) return;
    t.geser = Math.max(t.geser, Math.abs(e.clientX - t.x));
    taruh((e.clientX - t.x) / (e.currentTarget.clientWidth * 0.86));
    if (Math.abs(posisi.current - t.terakhir) > 0.03) { t.terakhir = posisi.current; suaraKeresek(); getar(4); }
  };
  const naik = () => {
    const t = tarik.current;
    tarik.current = null;
    if (!t) return;
    if (t.geser < 8) return; // ketukan: ditangani onClick
    onSuara();
    if (posisi.current > CUKUP) jalan(1, 220, selesai);
    else jalan(0, 260);
  };

  return (
    <div className={`mj-segel${lepas ? ' mj-lepas' : ''}`} ref={akar} data-diam inert={lepas}>
      <div className="mj-film mj-film-atas" aria-hidden="true"><i /></div>
      <div className="mj-film mj-film-bawah" aria-hidden="true"><i /></div>
      <button
        className="mj-pita" type="button" onPointerDown={turun} onPointerMove={gerak} onPointerUp={naik}
        onPointerCancel={() => { tarik.current = null; jalan(0, 260); }}
        onClick={() => { if (posisi.current < 0.02) sobekSendiri(); }}
      >
        <span className="mj-pita-badan"><b>Tarik untuk membuka</b><i aria-hidden="true" /></span>
        <span className="mj-gulung" aria-hidden="true" />
      </button>
    </div>
  );
}
