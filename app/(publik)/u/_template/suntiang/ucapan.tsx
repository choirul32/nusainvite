'use client';

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { CARANO } from './aset';
import { bunyiSirih } from './bunyi';

/* Tiap ucapan selembar daun sirih di carano, wadah penyambut tamu. Daun yang diketuk terangkat dari susunan. */

const DEPAN = 5;
const BELAKANG = 6;
const MUAT = DEPAN + BELAKANG;

/** Sudut kipas dan panjang daun ke-i; barisan depan lebih pendek. */
function letak(i: number, banyak: number) {
  const depan = i < DEPAN;
  const [ke, n] = depan ? [i, Math.min(DEPAN, banyak)] : [i - DEPAN, Math.min(BELAKANG, banyak - DEPAN)];
  const lebar = depan ? 60 : 44;
  return { s: n > 1 ? -lebar + (2 * lebar * ke) / (n - 1) : 0, j: depan ? 0 : 1 };
}

function Sirih() {
  return (
    <svg viewBox="0 0 80 100" aria-hidden="true">
      <path d="M40 98C16 84 3 62 4 40C5 18 20 8 40 3C60 8 75 18 76 40C77 62 64 84 40 98Z" fill="url(#mn-sirih)" stroke="#0c3d22" strokeWidth="1.6" />
      <path d="M40 97V8M40 82C27 72 16 56 13 36M40 82C53 72 64 56 67 36M40 62C32 52 27 38 27 20M40 62C48 52 53 38 53 20" fill="none" stroke="#c6e39a" strokeOpacity=".6" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Tarimo kasih. Doa Anda kini selembar sirih di carano kami.', () => { setHalaman(0); bunyiSirih(4); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? tampil[0];
  return (
    <>
      <div className="mn-carano">
        <svg width="0" height="0" aria-hidden="true"><defs><linearGradient id="mn-sirih" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5fae52" /><stop offset=".55" stopColor="#2f8040" /><stop offset="1" stopColor="#155a30" /></linearGradient></defs></svg>
        <ul key={halaman}>
          {tampil.map((x, i) => {
            const l = letak(i, tampil.length);
            return (
              <li key={x.id} style={{ '--s': `${l.s}deg`, '--j': l.j, '--i': i } as CSSProperties}>
                <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); bunyiSirih(i); }}>
                  <Sirih /><b aria-hidden="true">{x.nama.trim().charAt(0).toUpperCase()}</b>
                </button>
              </li>
            );
          })}
        </ul>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={CARANO.src} alt="" width={CARANO.w} height={CARANO.h} loading="lazy" draggable={false} />
      </div>
      {u.semua.length > 1 ? <p className="mn-petunjuk">Ketuk daun sirih untuk membaca doanya.</p> : null}
      <div className="mn-kartu"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol mn-lagi" type="button" onClick={() => setHalaman((h) => h + 1)}>Sirih berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Kirim doa" />
    </>
  );
}
