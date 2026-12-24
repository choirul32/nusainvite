'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState } from 'react';
import type { Gambar } from '../adat/rumpun';

type Props = {
  /** Lembar berisi dua pose berdampingan: diam lalu bereaksi. */ g: Gambar;
  /** Nama untuk pembaca layar, mis. "ayam kampung". */ nama: string;
  kelas?: string; bunyi: () => void; saat?: (el: HTMLElement) => void;
};

/** Tokoh dua pose. Diketuk, ia bereaksi lalu kembali diam. Gayanya di laris/dasar.css. */
export default function Tokoh({ g, nama, kelas = '', bunyi, saat }: Props) {
  const jam = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [aksi, setAksi] = useState(false);
  useEffect(() => () => clearTimeout(jam.current), []);
  return (
    <button
      type="button" className={`lr-tokoh ${kelas}${aksi ? ' lr-aksi' : ''}`} style={{ aspectRatio: `${g.w / 2} / ${g.h}` }} aria-label={`Sapa ${nama}`}
      onClick={(e) => { setAksi(true); bunyi(); saat?.(e.currentTarget); clearTimeout(jam.current); jam.current = setTimeout(() => setAksi(false), 1500); }}
    >
      <span><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></span>
    </button>
  );
}
