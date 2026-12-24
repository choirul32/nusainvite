'use client';

import { useEffect, useRef } from 'react';
import { usePembuka } from '../adat/akar';
import { kurangiGerak } from '../popup-jawa/gerak';
import { bunyiTanam, gemerincing, laguBuka } from './bunyi';
import { Mahkota as Mesin } from './mesin';

/* Suntiang di panggung. Saat fase diam, jari tamu di mana pun di layar menanam bunga; setelah cukup banyak,
   sisanya tersusun sendiri dan pembuka dimulai. */

/** Dipakai tombol di halaman pembuka: menyusun semua bunga tanpa mengusap. */
export const kendali = { susun: () => {} };

export default function Mahkota() {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<Mesin | null>(null);
  const { fase, mulai } = usePembuka();
  const terbuka = useRef(mulai);
  useEffect(() => { terbuka.current = mulai; }, [mulai]);

  useEffect(() => {
    if (!kanvas.current) return;
    const m = new Mesin(kanvas.current, { saatTanam: bunyiTanam, saatPenuh: () => { laguBuka(); terbuka.current(); } });
    m.hidupkan(!kurangiGerak());
    mesin.current = m;
    return () => { m.lepas(); mesin.current = null; };
  }, []);

  useEffect(() => {
    const m = mesin.current;
    const el = kanvas.current;
    if (!m || !el) return;
    if (fase !== 'diam') { m.penuhkan(); return; }
    m.kosongkan();
    let jeda: ReturnType<typeof setTimeout> | undefined;
    let sudah = false;
    const susun = () => {
      if (sudah) return;
      sudah = true;
      clearTimeout(jeda);
      if (kurangiGerak()) { m.penuhkan(); laguBuka(); terbuka.current(); } else m.susunSisa();
    };
    kendali.susun = susun;
    const saat = (e: globalThis.PointerEvent) => {
      if (sudah || (e.pointerType === 'mouse' && e.buttons === 0) || (e.target as Element | null)?.closest?.('button')) return;
      const k = el.getBoundingClientRect();
      const titik = e.getCoalescedEvents?.() ?? [];
      for (const t of titik.length ? titik : [e]) m.tanamDekat(t.clientX - k.x, t.clientY - k.y, k.width * 0.085);
      if (m.tertanam > 0.5) susun();
    };
    /* Jari diangkat setelah menanam beberapa bunga: beri waktu usapan berikutnya, lalu selesaikan sendiri. */
    const lepas = () => { clearTimeout(jeda); if (m.tertanam > 0.05) jeda = setTimeout(susun, 1100); };
    window.addEventListener('pointerdown', saat);
    window.addEventListener('pointermove', saat);
    window.addEventListener('pointerup', lepas);
    window.addEventListener('pointercancel', lepas);
    return () => {
      clearTimeout(jeda);
      kendali.susun = () => {};
      window.removeEventListener('pointerdown', saat);
      window.removeEventListener('pointermove', saat);
      window.removeEventListener('pointerup', lepas);
      window.removeEventListener('pointercancel', lepas);
    };
  }, [fase]);

  return <canvas ref={kanvas} className="mn-mahkota" aria-hidden="true" onPointerDown={() => { if (fase === 'selesai') { mesin.current?.hentak(15); gemerincing(); } }} />;
}
