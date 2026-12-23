'use client';

import { useEffect, useRef } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { jepit } from './letak';

/* Perahu berlentera yang ikut turun bersama scroll. Posisi vertikalnya murni CSS (sticky) dan
   berhenti sendiri di ujung .ts-kanal, yaitu di kaki dermaga; skrip ini hanya memberi kelokan. */
export default function Perahu() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const kanal = el?.closest('.ts-kanal');
    if (!el || !kanal || kurangiGerak()) return;
    let antre = 0;
    const lukis = () => {
      antre = 0;
      const r = kanal.getBoundingClientRect();
      const H = window.innerHeight;
      if (r.top > H || r.bottom < -H) return;
      const p = -r.top / (H * 0.55);
      /* Mendekati dermaga kelokan mengecil sampai perahu lurus. */
      const lepas = jepit((r.bottom - H * 0.75) / H);
      el.style.setProperty('--x', `${(Math.sin(p) * Math.min(window.innerWidth * 0.16, 150) * lepas).toFixed(1)}px`);
      el.style.setProperty('--putar', `${(-Math.cos(p) * 13 * lepas).toFixed(1)}deg`);
    };
    const minta = () => { antre ||= requestAnimationFrame(lukis); };
    lukis();
    window.addEventListener('scroll', minta, { passive: true });
    window.addEventListener('resize', minta);
    return () => {
      cancelAnimationFrame(antre);
      window.removeEventListener('scroll', minta);
      window.removeEventListener('resize', minta);
    };
  }, []);

  return (
    <div className="ts-jalur" aria-hidden="true">
      <div className="ts-perahu" ref={ref}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/taman-sari/gambar/perahu.webp" alt="" width={255} height={778} />
      </div>
    </div>
  );
}
