'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { JAGUNG, KARAMEL, KOTAK, MESIN } from './aset';
import { ding, kucur, letup, lepas as lempar } from './bunyi';
import { Kucing } from './hidup';
import { Jagung } from './jagung';

type Tahap = 'siap' | 'penuh' | 'tuang' | 'kotak' | 'udara';
const KET: Record<Tahap, string> = {
  siap: 'Tahan tombolnya sampai jagungnya meletup semua.', penuh: 'Kacanya penuh. Tuang ke kotak Anda.',
  tuang: 'Sebentar, sedang dituang.', kotak: 'Popcorn Anda siap. Filmnya boleh dimulai.', udara: 'Penonton bersorak.',
};

/** Mesin popcorn: tombol ditahan, jagung meletup sampai penuh, dituang ke kotak, lalu boleh dilempar. */
export default function Popcorn() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<Jagung | null>(null);
  const jam = useRef<ReturnType<typeof setInterval>>(undefined);
  const nanti = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Jari yang masih menahan saat kaca penuh tidak boleh ikut menekan tombol berikutnya ketika diangkat. */
  const buta = useRef(0);
  const [tahap, setTahap] = useState<Tahap>('siap');
  const [panas, setPanas] = useState(false);

  useEffect(() => {
    const el = kanvas.current;
    if (!el) return;
    let j: Jagung | null = null;
    /* Mesinnya baru disusun saat hampir terlihat. */
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting || j) return;
      j = new Jagung(el, [...JAGUNG, KARAMEL].map((x) => x.src), { x: 0.075, y: 0.236, w: 0.388, h: 0.334 }, { x: 0.6, y: 0.65, w: 0.305, h: 0.2 });
      mesin.current = j;
    }, { rootMargin: '60% 0px' });
    const ro = new ResizeObserver(() => j?.ukur());
    io.observe(el); ro.observe(el);
    return () => { io.disconnect(); ro.disconnect(); clearInterval(jam.current); clearTimeout(nanti.current); j?.lepas(); mesin.current = null; };
  }, []);

  const padam = useCallback(() => { clearInterval(jam.current); setPanas(false); }, []);
  const panaskan = () => {
    const j = mesin.current;
    if (!j || tahap !== 'siap') return;
    if (kurangiGerak()) { while (j.isi < j.penuh) j.letupkan(true); setTahap('penuh'); return; }
    setPanas(true);
    clearInterval(jam.current);
    jam.current = setInterval(() => {
      j.letupkan(); letup();
      if (j.isi % 5 === 0) getar(4);
      if (j.isi >= j.penuh) { padam(); setTahap('penuh'); ding(4); }
    }, 46);
  };
  const tekan = () => {
    buta.current = Infinity;
    const angkat = () => { buta.current = performance.now() + 350; window.removeEventListener('pointerup', angkat); window.removeEventListener('pointercancel', angkat); };
    window.addEventListener('pointerup', angkat); window.addEventListener('pointercancel', angkat);
    panaskan();
  };
  const tuang = () => { if (performance.now() < buta.current) return; const l = kurangiGerak(); mesin.current?.tuang(l); if (l) { setTahap('kotak'); return; } setTahap('tuang'); kucur(); setTimeout(kucur, 600); nanti.current = setTimeout(() => { setTahap('kotak'); ding(6); }, 1950); };
  const lemparkan = () => { setTahap('udara'); lempar(); getar([10, 30, 10]); mesin.current?.lempar(); nanti.current = setTimeout(() => setTahap('siap'), kurangiGerak() ? 0 : 1900); };

  return (
    <>
      <div className={`mp-warung tm-tanpa-ketuk mp-saat-${tahap}${panas ? ' mp-panas' : ''}`}>
        <i className="mp-bara" aria-hidden="true" />
        <canvas ref={kanvas} aria-hidden="true" />
        <img className="mp-mesin" src={MESIN.src} alt="" width={MESIN.w} height={MESIN.h} loading="lazy" draggable={false} />
        <img className="mp-kotak" src={KOTAK.src} alt="" width={KOTAK.w} height={KOTAK.h} loading="lazy" draggable={false} />
        <Kucing />
      </div>
      <p className="mp-ket" role="status">{KET[tahap]}</p>
      <div className="ad-baris mp-tengahkan">
        {tahap === 'siap' ? (
          <button
            key="panas" className="ad-tombol ad-utama mp-tahan" type="button" onPointerDown={tekan} onPointerUp={padam} onPointerLeave={padam} onPointerCancel={padam} onContextMenu={(e) => e.preventDefault()}
            /* Papan ketik dan pembaca layar: sekali tekan, jagungnya meletup sampai penuh. */
            onClick={(e) => { if (e.detail === 0) panaskan(); }}
          >Tahan untuk memanaskan</button>
        ) : <button key={tahap === 'penuh' || tahap === 'tuang' ? 'tuang' : 'lempar'} className="ad-tombol ad-utama" type="button" disabled={tahap === 'tuang' || tahap === 'udara'} onClick={tahap === 'penuh' ? tuang : lemparkan}>{tahap === 'penuh' || tahap === 'tuang' ? 'Tuang ke kotak' : 'Lempar ke udara'}</button>}
      </div>
    </>
  );
}
