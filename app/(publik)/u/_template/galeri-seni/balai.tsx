'use client';

import { useEffect, useRef, type CSSProperties, type PointerEvent } from 'react';
import type { DataJudul } from '../popup-jawa/tipe';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { kataTerpanjang } from '../taman-sari/letak';
import { suaraLampu, suaraSenter } from './bunyi';
import { Lukisan } from './karya';
import { ketemu, sinari } from './senter';

/* Pembuka: balai museum yang gelap. Senter mengikuti jari atau tetikus; setelah sebagian besar lukisan
   utama tersinari, lampu menyala. Tombol "Nyalakan lampu" memberi hasil yang sama tanpa menggeser. */

export type PropsBalai = {
  judul: DataJudul; tanggal: string; tempat: string; foto: string | null; tamu: string | null; inisial: string;
  terang: boolean; onSuara: () => void; onTerang: () => void;
};

export default function Balai({ judul, tanggal, tempat, foto, tamu, inisial, terang, onSuara, onTerang }: PropsBalai) {
  const akar = useRef<HTMLElement>(null);
  const senter = useRef<HTMLElement>(null);
  const lukisan = useRef<HTMLDivElement>(null);
  const tujuan = useRef<{ x: number; y: number } | null>(null);
  const kena = useRef(new Set<number>());

  const nyalakan = () => {
    suaraLampu();
    getar([20, 60, 12]);
    onTerang();
  };
  const terbaru = useRef(nyalakan);
  useEffect(() => { terbaru.current = nyalakan; });

  useEffect(() => {
    const el = akar.current;
    const s = senter.current;
    if (terang || !el || !s) return;
    const diam = kurangiGerak();
    let x = el.clientWidth * 0.2;
    let y = el.clientHeight * 0.3;
    let id = 0;
    let selesai = false;
    const gambar = (t: number) => {
      const { clientWidth: l, clientHeight: h } = el;
      /* Sebelum disentuh, senter berayun sendiri di tepi supaya tamu paham ada yang bisa dicari. */
      const a = tujuan.current ?? { x: l * (diam ? 0.2 : 0.2 + 0.12 * Math.sin(t / 1300)), y: h * (diam ? 0.3 : 0.3 + 0.07 * Math.sin(t / 900)) };
      const k = diam ? 1 : 0.2;
      x += (a.x - x) * k;
      y += (a.y - y) * k;
      s.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (tujuan.current && lukisan.current && !selesai) {
        const o = el.getBoundingClientRect();
        const r = lukisan.current.getBoundingClientRect();
        sinari(kena.current, { x: r.left - o.left, y: r.top - o.top, l: r.width, t: r.height }, x, y, Math.min(l * 0.24, 130));
        if (ketemu(kena.current)) { selesai = true; terbaru.current(); return; }
      }
      id = requestAnimationFrame(gambar);
    };
    id = requestAnimationFrame(gambar);
    return () => cancelAnimationFrame(id);
  }, [terang]);

  const arahkan = (e: PointerEvent<HTMLElement>) => {
    if (terang) return;
    const o = e.currentTarget.getBoundingClientRect();
    /* Di layar sentuh cahaya jatuh sedikit di atas jari supaya tidak tertutup. */
    tujuan.current = { x: e.clientX - o.left, y: e.clientY - o.top - (e.pointerType === 'mouse' ? 0 : 64) };
  };
  const huruf = { '--k': Math.max(kataTerpanjang(judul.nama1), kataTerpanjang(judul.nama2)) } as CSSProperties;

  return (
    <header
      className={`gs-balai${terang ? ' gs-terang' : ''}`} ref={akar} onPointerMove={arahkan}
      onPointerDown={(e) => { arahkan(e); if (!terang) suaraSenter(); }}
      onPointerUp={onSuara}
    >
      <div className="gs-dinding" aria-hidden="true">
        <div className="gs-bingkai gs-hias gs-hias-1"><div className="gs-isi" /></div>
        <div className="gs-bingkai gs-hias gs-hias-2"><div className="gs-isi" /></div>
      </div>
      <div className="gs-utama" ref={lukisan}>
        <i className="gs-lampu" aria-hidden="true" />
        <div className="gs-bingkai"><div className="gs-isi"><Lukisan src={foto} alt={`Lukisan ${judul.nama1} dan ${judul.nama2}`} inisial={inisial} /></div></div>
      </div>
      <div className="gs-judul" style={huruf}>
        <h1>{judul.nama1} <em>&amp;</em> {judul.nama2}</h1>
        {tanggal ? <p>{tanggal}</p> : null}
        {tempat ? <p>{tempat}</p> : null}
      </div>
      <div className="gs-gelap" aria-hidden="true"><i ref={senter} /></div>
      {terang ? <a className="gs-tombol gs-garis gs-masuk" href="#gs-mempelai">Lihat undangan</a> : (
        <div className="gs-ajak">
          <p><b>{tamu ? `Untuk ${tamu}` : 'Selamat datang'}</b></p>
          <p>Museum sedang gelap. Geser senter dan temukan lukisan kami.</p>
          <button className="gs-tombol gs-garis" type="button" onClick={() => { onSuara(); nyalakan(); }}>Nyalakan lampu</button>
        </div>
      )}
    </header>
  );
}
