import type { ReactNode } from 'react';

/* Potongan kecil yang dipakai banyak bagian: ikon SVG dan kepala bagian (label + judul + hiasan). */

export function Ikon({ id }: { id: string }) {
  return (
    <svg className="sc-ikon" aria-hidden="true">
      <use href={`#sc-i-${id}`} />
    </svg>
  );
}

export function Kepala({ label, judul, tambahan }: { label: string; judul: string; tambahan?: ReactNode }) {
  return (
    <div className="sc-kepala">
      <span className="sc-label">{label}</span>
      <h2 className="sc-judul">{judul}</h2>
      <svg className="sc-hiasan" viewBox="0 0 190 22" aria-hidden="true">
        <path pathLength={1} d="M4 11h56c10 0 14-7 22-7 6 0 8 4 8 7s-2 7-8 7c-8 0-12-7-22-7" />
        <path pathLength={1} d="M186 11h-56c-10 0-14-7-22-7-6 0-8 4-8 7s2 7 8 7c8 0 12-7 22-7" />
        <path className="sc-inti" d="M95 6l5 5-5 5-5-5z" />
      </svg>
      {tambahan}
    </div>
  );
}
