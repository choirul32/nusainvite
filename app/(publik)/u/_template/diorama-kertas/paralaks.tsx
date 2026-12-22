'use client';

import { useMemo } from 'react';
import { awan, berbayang, bingkai, bukit, mentari, svg } from './kertas';

/* Lapisan kertas yang bergeser saat halaman digulir (laju dibaca Kerangka lewat data-laju).
   Komponen klien supaya teks SVG-nya tidak ikut terkirim dua kali di muatan RSC. */

type Lapis = [string, number];
const LUAS: [number, number, number] = [-200, 600, 900];
const PINTU: [number, number, number, number] = [-200, -400, 600, 1200];

/* Urutan: dari paling belakang ke paling depan. */
const kepala = (): Lapis[] => [
  [mentari(292, 392, 46, '#f3d29c') + awan(70, 318, 0.8) + awan(345, 268, 0.6), 0.45],
  [bukit('#c9b08f', 430, 60, 110, 0.4, ['#8f7a5e', '#7d5c45'], LUAS), 0.32],
  [bukit('#a9b89f', 480, 55, 95, 2.2, ['#6c8266', '#7d5c45'], LUAS), 0.2],
  [berbayang((o) => bukit(o ?? '#7f9479', 540, 45, 130, 4, null, LUAS)), 0.08],
  [berbayang((o) => `<path fill="${o ?? '#fbf6ee'}" d="M-200 900V585Q-100 560 0 580T200 575T400 580T600 572V900Z"/>`), 0],
];
const penutup = (): Lapis[] => [
  [mentari(200, 220, 40, '#f5d7a4') + awan(100, 170, 0.8), 0.3],
  [bukit('#c2cdb6', 345, 45, 100, 1, ['#6c8266', '#7d5c45'], [-200, 600, 1200]), 0.22],
  [bingkai('#efdfc8', 250, 150, 8, null, PINTU), 0.14],
  [bingkai('#d5ddcd', 304, 108, 12, '#93a390', PINTU), 0.06],
];

export default function Paralaks({ jenis }: { jenis: 'kepala' | 'penutup' }) {
  const lapis = useMemo(() => (jenis === 'kepala' ? kepala() : penutup()), [jenis]);
  return lapis.map(([isi, laju]) => (
    <div
      className="dk-pl" key={laju} data-laju={laju} data-pangkal={jenis === 'kepala' ? 'atas' : 'tengah'} aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: svg(isi, jenis === 'kepala' ? '0 0 400 600' : '0 0 400 500') }}
    />
  ));
}
