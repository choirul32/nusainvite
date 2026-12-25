'use client';

import { useEffect, useRef, useState } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { susun } from './bentuk';
import { antrekan, hurufSiap, siapkan } from './percetakan';
import Relief from './relief';

const [LEBAR, TINGGI, TITIK] = [600, 84, 1.5];

/** Sepuluh angka dipahat sekali di satu papan panjang, lalu disalin ke tiap kotak. */
function useDeret(): HTMLCanvasElement | null {
  const [papan, setPapan] = useState<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let hidup = true;
    const batal = antrekan(() => {
      return hurufSiap().then(() => siapkan((b, t) => susun(b, LEBAR, TINGGI, t, { jenis: 'angka', teks: '0123456789', deret: true }), TITIK)).then((u) => {
        const k = document.createElement('canvas');
        u.cetak(k, TITIK, { cahaya: [-0.7, -0.45] }); u.lepas();
        if (hidup) setPapan(k);
      }).catch(() => {});
    });
    return () => { hidup = false; batal(); };
  }, []);
  return papan;
}

function Angka({ n, papan }: { n: string; papan: HTMLCanvasElement | null }) {
  const el = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const k = el.current;
    const i = Number(n);
    if (!k || !papan || !Number.isFinite(i)) return;
    const l = papan.width / 10;
    k.width = l; k.height = papan.height;
    k.getContext('2d')?.drawImage(papan, i * l, 0, l, papan.height, 0, 0, l, papan.height);
  }, [n, papan]);
  return <span className="uj-angka"><canvas ref={el} key={n} hidden={!papan} />{papan ? null : <b>{n}</b>}</span>;
}

export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  const papan = useDeret();
  if (sudahTiba(sisa)) return <p className="uj-tiba-hari">Hari bahagia sudah tiba</p>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <div className="uj-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
      <div className="uj-hari">{sisa ? <Relief b={{ jenis: 'angka', teks: String(sisa.hari) }} /> : null}</div>
      <p>hari lagi</p>
      <ul>{kecil.map(([t, nama]) => <li key={nama}><span aria-hidden="true">{[...t].map((x, i) => <Angka key={i} n={x} papan={papan} />)}</span><span>{nama}</span></li>)}</ul>
    </div>
  );
}
