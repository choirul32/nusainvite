'use client';

import { useCallback, useRef, type CSSProperties, type ReactNode } from 'react';
import { useGulir } from '../laris/gulir';
import type { OpsiPapan } from './bentuk';
import Relief from './relief';

/** Papan berbingkai ukiran; isinya bidang kapur polos tempat semua tulisan. Di sisi yang ditumbuhi rumpun, tulisannya diberi jarak. */
export function Papan({ o, kelas = '', children }: { o: OpsiPapan; kelas?: string; children: ReactNode }) {
  const tumbuh = o.rumpun ?? [];
  const ruang = `${tumbuh.some((k) => k < 2) ? ' uj-atas' : ''}${tumbuh.some((k) => k > 1) || o.burung ? ' uj-bawah' : ''}`;
  return <div className={`uj-papan ${kelas}${ruang}`} style={{ '--l': `${(o.l ?? 32) + 15}px` } as CSSProperties}><Relief b={{ jenis: 'papan', ...o }} /><div className="uj-isi">{children}</div></div>;
}

/** Cahaya yang jatuh lewat kerawang ke dinding kapur; bergeser saat digulir. */
export function Cahaya({ balik }: { balik?: boolean }) {
  const el = useRef<HTMLElement>(null);
  const gambar = useCallback((p: number, e: HTMLElement) => { const b = e.firstElementChild as HTMLElement | null; if (b) b.style.transform = `translate3d(${((p - 0.5) * 90).toFixed(1)}px,${((p - 0.5) * -70).toFixed(1)}px,0)`; }, []);
  useGulir(el, gambar);
  return <i ref={el} className={`uj-cahaya${balik ? ' uj-balik' : ''}`} aria-hidden="true"><b /></i>;
}
