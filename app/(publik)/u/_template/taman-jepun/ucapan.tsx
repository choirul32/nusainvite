'use client';

import { useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import type { DataUcapan } from '../popup-jawa/tipe';
import { BOKOR, GUMITIR, GUMITIR_KUNING, JEPUN, JEPUN_MERAH, PADMA, UNGU } from './aset';
import { tetes } from './bunyi';

/* Tiap ucapan sekuntum bunga di bokor air, tersusun melingkar dari tengah. Jenis bunga mengikuti lingkarannya. */

const LINGKAR = [
  { n: 6, jari: 12.6, besar: 12, jenis: [JEPUN] },
  { n: 12, jari: 23.6, besar: 10.6, jenis: [GUMITIR, JEPUN_MERAH, GUMITIR_KUNING] },
];
const MUAT = LINGKAR.reduce((a, l) => a + l.n, 0);

function letak(i: number) {
  let sisa = i;
  for (const [k, l] of LINGKAR.entries()) {
    if (sisa < l.n) {
      const s = (sisa / l.n) * Math.PI * 2 - Math.PI / 2 + k * 0.28;
      return { x: 50 + Math.cos(s) * l.jari, y: 50 + Math.sin(s) * l.jari, besar: l.besar, g: l.jenis[sisa % l.jenis.length], putar: (sisa * 360) / l.n };
    }
    sisa -= l.n;
  }
  return null;
}
/* Kelopak kecil di tepi air sebagai hiasan tetap, supaya bokor tetap indah walau ucapannya baru sedikit. */
const TEPI = Array.from({ length: 16 }, (_, i) => {
  const s = (i / 16) * Math.PI * 2;
  return { x: 50 + Math.cos(s) * 32.2, y: 50 + Math.sin(s) * 32.2, g: i % 2 ? UNGU : GUMITIR_KUNING };
});

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [riak, setRiak] = useState(0);
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Matur suksma. Doa Anda menjadi bunga di bokor ini.', () => { setHalaman(0); setRiak((n) => n + 1); tetes(2); tetes(4); });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const tampil = u.semua.slice((halaman % banyak) * MUAT, (halaman % banyak) * MUAT + MUAT);
  const aktif = u.aktif ?? u.semua[0];
  const gaya = (x: number, y: number, besar: number, i: number, putar = 0) => ({ '--x': `${x}%`, '--y': `${y}%`, '--besar': `${besar}%`, '--i': i, '--r': `${putar}deg` }) as CSSProperties;
  return (
    <>
      <div className="tj-bokor">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={BOKOR.src} alt="" width={BOKOR.w} height={BOKOR.h} loading="lazy" draggable={false} />
        {riak > 0 ? <span key={riak} className="tj-riak-besar" aria-hidden="true"><i /><i /></span> : null}
        <div className="tj-mandala">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {TEPI.map((t, i) => <img key={`t${i}`} className="tj-bunga" style={gaya(t.x, t.y, 5.6, i)} src={t.g.src} alt="" width={t.g.w} height={t.g.h} loading="lazy" draggable={false} />)}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="tj-bunga" style={gaya(50, 50, 12.5, 0)} src={PADMA.src} alt="" width={PADMA.w} height={PADMA.h} loading="lazy" draggable={false} />
          {/* Tempat yang belum terisi ditutup bunga kecil supaya lingkarannya utuh. */}
          {Array.from({ length: MUAT - tampil.length }, (_, i) => {
            const l = letak(i + tampil.length);
            // eslint-disable-next-line @next/next/no-img-element
            return l ? <img key={`k${i}`} className="tj-bunga tj-isi" style={gaya(l.x, l.y, 6, i + 6, l.putar)} src={(i % 2 ? JEPUN : JEPUN_MERAH).src} alt="" width={200} height={190} loading="lazy" draggable={false} /> : null;
          })}
          <ul>
            {tampil.map((x, i) => {
              const l = letak(i);
              if (!l) return null;
              return (
                <li key={x.id} className="tj-bunga" style={gaya(l.x, l.y, l.besar, i + 4, l.putar)}>
                  <button type="button" aria-pressed={x.id === aktif?.id} aria-label={`Baca doa dari ${x.nama}`} onClick={() => { u.setPilih(x.id); setRiak((n) => n + 1); tetes(i); }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={l.g.src} alt="" width={l.g.w} height={l.g.h} draggable={false} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {u.semua.length > 1 ? <p className="tj-petunjuk">Ketuk bunga untuk membaca doanya.</p> : null}
      <div className="tj-kartu"><BacaDoa u={u} /></div>
      {banyak > 1 ? <button className="ad-tombol tj-lagi" type="button" onClick={() => { setHalaman((h) => h + 1); setRiak((n) => n + 1); }}>Bunga berikutnya</button> : null}
      <IsianUcapan u={u} tombol="Letakkan bunga" />
    </>
  );
}
