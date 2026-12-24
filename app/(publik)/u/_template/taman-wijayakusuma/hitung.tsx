'use client';

import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';

/** Jalur sisi terang bulan untuk bagian p (0 gelap, 1 purnama). */
function sabit(p: number): string {
  const x = Math.round((1 - 2 * p) * 480) / 10;
  return `M50 2A48 48 0 0 1 50 98A${Math.abs(x)} 48 0 0 ${x > 0 ? 0 : 1} 50 2Z`;
}

/** Hitung mundur di empat bulan: harinya purnama; sabit jam, menit, dan detik menyusut bersama waktunya. */
export default function Hitung({ target, label }: { target: string; label: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <h2 className="ad-judul">Hari bahagia sudah tiba</h2>;
  const kecil: [number | undefined, string, number][] = [[sisa?.jam, 'jam', 24], [sisa?.menit, 'menit', 60], [sisa?.detik, 'detik', 60]];
  return (
    <>
      <h2 className="ad-judul ad-m">Menuju {label}</h2>
      <div className="tw-purnama" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari lagi` : undefined}><p><b>{sisa ? sisa.hari : '–'}</b><span>malam lagi</span></p></div>
      <ul className="tw-sabit">
        {kecil.map(([n, nama, penuh]) => (
          <li key={nama}>
            <svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#24336b" stroke="#6d7fc4" strokeWidth="1.5" /><path d={sabit((n ?? 0) / penuh)} fill="#fff3cf" /></svg>
            <b>{n === undefined ? '–' : dua(n)}</b><span>{nama}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
