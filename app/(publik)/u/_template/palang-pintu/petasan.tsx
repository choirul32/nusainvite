import type { CSSProperties } from 'react';

/** Petasan renceng yang menggantung. Meledak dari bawah ke atas saat pembuka berjalan (gerak.css). */
export const BANYAK = 13;
export default function Petasan({ kelas }: { kelas: string }) {
  return <div className={`pp-renceng ${kelas}`} aria-hidden="true">{Array.from({ length: BANYAK }, (_, i) => <i key={i} style={{ '--n': BANYAK - 1 - i } as CSSProperties}><b /><b /></i>)}</div>;
}
