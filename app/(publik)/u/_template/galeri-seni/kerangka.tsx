'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { DataJudul } from '../popup-jawa/tipe';
import { efek, jedaKonteks } from '../popup-jawa/bunyi';
import { musikMuseum } from './bunyi';
import Balai from './balai';

/* Akar halaman: balai gelap, kunci gulir sampai lampu menyala, musik, dan tombol suara. */

type Props = {
  judul: DataJudul; tanggal: string; tempat: string; foto: string | null; tamu: string | null; inisial: string;
  musik: string | null; langsungJadi: boolean; children: ReactNode;
};

export default function Kerangka({ musik, langsungJadi, children, ...balai }: Props) {
  const audio = useRef<HTMLAudioElement>(null);
  const lanjut = useRef(false);
  const sudah = useRef(false);
  const [jadi, setJadi] = useState(langsungJadi);
  const [nyala, setNyala] = useState(false);

  useEffect(() => {
    const saatUbah = () => {
      const a = audio.current;
      jedaKonteks(document.hidden);
      if (!a) return;
      if (document.hidden && !a.paused) { a.pause(); lanjut.current = true; }
      else if (!document.hidden && lanjut.current) { lanjut.current = false; a.play().catch(() => setNyala(false)); }
    };
    document.addEventListener('visibilitychange', saatUbah);
    return () => { document.removeEventListener('visibilitychange', saatUbah); musikMuseum(false); };
  }, []);

  const suara = (hidup: boolean) => {
    efek.aktif = hidup;
    setNyala(hidup);
    if (!musik) musikMuseum(hidup);
    const a = audio.current;
    if (!a) return;
    if (hidup) a.play().catch(() => { /* ditolak peramban; tombol suara bisa dicoba lagi */ });
    else a.pause();
  };
  /* Musik mulai saat geseran pertama dilepas, karena peramban butuh sentuhan yang selesai. */
  const suaraAwal = () => { if (!sudah.current) { sudah.current = true; suara(true); } };

  return (
    <div className={`gs-akar${jadi ? '' : ' gs-terkunci'}`}>
      {musik ? <audio ref={audio} src={musik} loop preload="none" /> : null}
      <Balai {...balai} terang={jadi} onSuara={suaraAwal} onTerang={() => setJadi(true)} />
      <div inert={!jadi}>{children}</div>
      {jadi ? (
        <button className="gs-suara" type="button" aria-pressed={nyala} aria-label={nyala ? 'Bisukan suara' : 'Nyalakan suara'} onClick={() => suara(!nyala)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 9v6h4l5 4V5L8 9z" />
            <path d={nyala ? 'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11' : 'M17 9.5l5 5M22 9.5l-5 5'} />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
