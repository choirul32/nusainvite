'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { KENDI } from './aset';
import { ding, goyang, kucur, teguk } from './bunyi';
import { Gelas, LEBAR, TINGGI } from './gelas';

type Tahap = 'kosong' | 'tuang' | 'penuh' | 'minum' | 'segar';
const KATA: Record<Tahap, string> = {
  kosong: 'Sambil menunggu, tuang segelas limun.', tuang: 'Terus, sampai penuh.', penuh: 'Segelas untuk Anda.', minum: 'Segar.', segar: 'Kendinya masih penuh kalau mau tambah.',
};

/** Limun dituang dari kendi. Tombol ditahan untuk menuang; sekali ketuk pun selalu mengisi sebagian. */
export default function Limun() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const gelas = useRef<Gelas | null>(null);
  const jalan = useRef<() => void>(() => {});
  const jeda = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mulaiTuang = useRef(0);
  const [tahap, setTahap] = useState<Tahap>('kosong');

  useEffect(() => {
    const el = kanvas.current;
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const g = new Gelas();
    gelas.current = g;
    const s = Math.min(2, window.devicePixelRatio || 1) * 1.1;
    el.width = LEBAR * s; el.height = TINGGI * s;
    g.gambar(c, s);
    let [bingkai, lalu, bunyi, tampak] = [0, 0, 0, false];
    const langkah = (kini: number) => {
      const dt = Math.min(0.033, (kini - lalu) / 1000);
      lalu = kini;
      const penuh = g.isi >= 1;
      const ramai = g.langkah(dt);
      if (g.tuang && kini - bunyi > 130) { bunyi = kini; kucur(g.isi); }
      if (!penuh && g.isi >= 1) { g.tuang = false; setTahap('penuh'); ding(2); getar(14); }
      if (g.sedot && g.isi <= 0.06) { g.sedot = false; setTahap('segar'); }
      g.gambar(c, s);
      bingkai = tampak && ramai ? requestAnimationFrame(langkah) : 0;
    };
    jalan.current = () => { if (!bingkai && tampak) { lalu = performance.now(); bingkai = requestAnimationFrame(langkah); } };
    const io = new IntersectionObserver((e) => { tampak = e[e.length - 1].isIntersecting; if (tampak) jalan.current(); });
    io.observe(el);
    return () => { cancelAnimationFrame(bingkai); bingkai = 0; tampak = false; io.disconnect(); clearTimeout(jeda.current); gelas.current = null; };
  }, []);

  const loncat = (isi: number, t: Tahap) => { const [g, el] = [gelas.current, kanvas.current]; const c = el?.getContext('2d'); if (g && el && c) { g.isi = isi; g.gambar(c, el.width / LEBAR); } setTahap(t); };
  const henti = useCallback(() => { const g = gelas.current; if (g) g.tuang = false; setTahap((t) => (t === 'tuang' ? 'kosong' : t)); }, []);
  const tuang = () => {
    const g = gelas.current;
    if (!g || tahap === 'penuh' || tahap === 'minum') return;
    if (kurangiGerak()) { loncat(1, 'penuh'); return; }
    clearTimeout(jeda.current);
    mulaiTuang.current = performance.now();
    g.tuang = true; setTahap('tuang'); jalan.current();
  };
  /** Ketukan singkat tetap menuang sekitar satu detik. */
  const lepas = () => { if (gelas.current?.tuang) jeda.current = setTimeout(henti, Math.max(0, 1150 - (performance.now() - mulaiTuang.current))); };
  const minum = () => {
    const g = gelas.current;
    if (!g) return;
    teguk();
    if (kurangiGerak()) { loncat(0.06, 'segar'); return; }
    g.sedot = true; setTahap('minum'); jalan.current();
  };
  const siapMinum = tahap === 'penuh' || tahap === 'minum';
  return (
    <div className={`kb-limun tm-tanpa-ketuk kb-l-${tahap}`}>
      <div className="kb-kedai" aria-hidden="true">
        <canvas ref={kanvas} width={LEBAR} height={TINGGI} onPointerDown={() => { gelas.current?.goyang(150); goyang(); jalan.current(); }} />
        <img src={KENDI.src} alt="" width={KENDI.w} height={KENDI.h} loading="lazy" draggable={false} />
      </div>
      <p className="kb-ket" role="status">{KATA[tahap]}</p>
      {/* Kunci berbeda supaya jari yang baru dilepas dari tombol tuang tidak ikut menekan tombol minum. */}
      {siapMinum
        ? <button key="minum" className="ad-tombol ad-utama" type="button" disabled={tahap === 'minum'} onClick={minum}>Minum</button>
        : <button key="tuang" className="ad-tombol ad-utama kb-tahan" type="button" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); tuang(); }} onPointerUp={lepas} onPointerCancel={lepas} onClick={(e) => { if (e.detail === 0) { tuang(); lepas(); } }}>Tahan untuk menuang</button>}
    </div>
  );
}
