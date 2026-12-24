'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { getar } from '../popup-jawa/gerak';
import { suara, tak } from './bunyi';
import { Kota } from './kota';
import { Lantai } from './lantai';
import { BARIS, KOLOM, pola } from './pola';

/** Permainan: usap jendela menara untuk menyalakannya, atau biarkan kotanya menyusun pola. Tidak ada kalah. */
export default function Jendela({ inisial }: { inisial: [string, string] }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const kota = useRef<Kota | null>(null);
  const jari = useRef<{ hidup: boolean; akhir: number } | null>(null);
  const [n, setN] = useState(0);
  const [ket, setKet] = useState('Usap jendelanya, atau minta kota menyusun pola.');
  const huruf = inisial.map((x) => x.trim().charAt(0).toUpperCase() || 'A');
  useEffect(() => {
    const el = kanvas.current;
    if (!el) return;
    const k = new Kota(el);
    kota.current = k;
    k.susun(new Set(Array.from({ length: KOLOM * BARIS }, (_, i) => i).filter((i) => (i * 29) % 11 === 0)));
    return () => k.henti();
  }, []);
  const sentuh = (e: PointerEvent<HTMLCanvasElement>, awal: boolean) => {
    const [k, r] = [kota.current, e.currentTarget.getBoundingClientRect()];
    if (!k) return;
    const i = k.di(e.clientX - r.left, e.clientY - r.top);
    if (awal) jari.current = { hidup: i < 0 || !k.nyala(i), akhir: -1 };
    const j = jari.current;
    if (!j || i < 0 || i === j.akhir) return;
    j.akhir = i;
    if (k.nyala(i) !== j.hidup) { k.atur(i, j.hidup); suara.tumbuh(i % 5); getar(4); setKet(`${k.jumlah()} jendela menyala.`); }
  };
  const nama = ['Sebuah hati untuk kota ini.', `${huruf[0]}, menyala sampai ke seberang.`, `${huruf[1]}, tepat di sebelahnya.`, 'Permata di puncak menara.', 'Panah ke atas, tanda lift sedang naik.'];
  const susun = () => { kota.current?.susun(pola(n, huruf)); setKet(nama[n % nama.length]); setN(n + 1); suara.mekar(); getar(10); };
  const padam = () => { kota.current?.susun(new Set()); setKet('Semua jendela padam. Giliran Anda.'); tak(0); };
  return (
    <>
      <Lantai pintu="kota">
        <div className="me-malam">
          <canvas ref={kanvas} role="img" aria-label="Menara dengan jendela yang bisa dinyalakan" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); sentuh(e, true); }} onPointerMove={(e) => { if (jari.current) sentuh(e, false); }} onPointerUp={() => { jari.current = null; }} onPointerCancel={() => { jari.current = null; }} />
        </div>
        <p className="me-ket-foto" role="status">{ket}</p>
      </Lantai>
      <div className="ad-baris me-tengahkan"><button className="ad-tombol" type="button" onClick={susun}>Susun pola</button><button className="ad-tombol" type="button" onClick={padam}>Padamkan</button></div>
    </>
  );
}
