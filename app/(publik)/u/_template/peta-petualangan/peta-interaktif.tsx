'use client';

import { useState } from 'react';
import { suaraKoin } from './bunyi';
import type { Titik } from './data';
import { JALUR, SIMPUL } from './jalur';
import { usePermainan } from './konteks';

/* Peta yang titiknya bisa diketuk (atau Enter/Spasi); keterangan muncul di bawah peta. */

export default function PetaInteraktif({ titik }: { titik: Titik[] }) {
  const { toast } = usePermainan();
  const [aktif, setAktif] = useState<number | null>(null);
  const [ketemu, setKetemu] = useState<number[]>([]);

  const periksa = (i: number) => {
    setAktif(i);
    if (ketemu.includes(i)) return;
    setKetemu((k) => (k.includes(i) ? k : [...k, i]));
    suaraKoin();
    if (ketemu.length + 1 === titik.length) toast('Semua titik peta ditemukan!');
  };

  const kini = aktif === null ? null : titik[aktif];
  return (
    <div className="pt-kanvas-peta">
      <svg className="pt-peta" viewBox="0 0 340 220" role="group" aria-label="Peta perjalanan, empat titik">
        <use href="#pt-peta-dekor" />
        <path className="pt-jalur" d={JALUR} />
        {SIMPUL.map((s, i) => {
          const akhir = i === SIMPUL.length - 1;
          const r = akhir ? 16 : 13;
          const u = akhir ? 20 : 16;
          return (
            <g
              key={s.ikon} tabIndex={0} role="button" aria-label={titik[i].judul} aria-pressed={aktif === i}
              className={`pt-titik${aktif === i ? ' pt-aktif' : ''}${ketemu.includes(i) ? ' pt-ditemukan' : ''}`}
              onClick={() => periksa(i)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); periksa(i); } }}
            >
              {/* sasaran ketuk ±44 px di layar kecil */}
              <circle cx={s.x} cy={s.y} r="24" fill="transparent" />
              {akhir ? <circle className="pt-denyut-tujuan" cx={s.x} cy={s.y} r={r} fill={s.warna} /> : null}
              <circle className="pt-lingkar" cx={s.x} cy={s.y} r={r} fill={s.warna} stroke={akhir ? '#f7ca5b' : '#fbf4e4'} strokeWidth="3" />
              <use href={`#pt-p-${s.ikon}`} x={s.x - u / 2} y={s.y - u / 2} width={u} height={u} stroke="#fff" fill="none" strokeWidth="1.8" />
              <text x={s.x} y={s.y + r + 15} textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="700" fill={akhir ? '#b83b3b' : '#241c15'}>{titik[i].label}</text>
              <circle className="pt-tanda" cx={s.x + r - 1} cy={s.y - r + 1} r="5" fill="#f7ca5b" stroke="#7a5410" />
            </g>
          );
        })}
      </svg>
      <div className="pt-info-peta">
        <span aria-live="polite">{kini ? <><b>{kini.judul}: </b>{kini.teks}</> : 'Ketuk ikon di peta untuk memeriksa titik koordinat.'}</span>
        <span className="pt-hitung">{ketemu.length}/{titik.length}</span>
      </div>
    </div>
  );
}
