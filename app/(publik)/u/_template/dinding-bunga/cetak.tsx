'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { BALOK, CAP } from './aset';
import { kerapatan } from '../laris/antre';
import { cap, denting } from './bunyi';
import { acak, muat } from './sobek';

/* Permainan: tamu menekan balok ke kertas, dan cetakannya langsung berulang setengah langkah seperti kertas dinding. */
const TINTA = [['Merah', '#e9a99b', '#9b2236'], ['Nila', '#a3b8d6', '#21325a'], ['Zaitun', '#bfc48c', '#485226'], ['Oker', '#f0c878', '#875010'], ['Ungu', '#cbb7da', '#4a2f68']] as const;
const KERTAS = [['krem', '#f6ecd6'], ['hijau pucat', '#cfd9bf'], ['merah muda', '#efcfc4'], ['nila', '#24365e']] as const;
/** Letak dalam pecahan lebar dan tinggi satu ulangan. */
type Jejak = { x: number; y: number; b: number; t: number };
const CONTOH: Jejak[] = [{ x: 0.26, y: 0.24, b: 0, t: 0 }, { x: 0.78, y: 0.3, b: 2, t: 2 }, { x: 0.3, y: 0.78, b: 1, t: 3 }, { x: 0.8, y: 0.8, b: 5, t: 1 }];
const TINGGI = 0.3;

export default function Cetak({ nama }: { nama: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const papan = useRef<HTMLCanvasElement>(null);
  const balok = useRef<HTMLImageElement>(null);
  const [b, setB] = useState(0);
  const [t, setT] = useState(0);
  const [kertas, setKertas] = useState(0);
  const [jejak, setJejak] = useState<Jejak[]>([CONTOH[1]]);
  const [kata, setKata] = useState('Pilih balok dan tinta, lalu ketuk kertasnya. Polanya berulang sendiri.');
  const [hasil, setHasil] = useState<string | null>(null);
  const q = useRef({ tinta: new Map<string, HTMLCanvasElement>(), w: 0, h: 0, jam: [] as ReturnType<typeof setTimeout>[], ke: 0 });

  /** Cap berwarna, dibuat sekali per pasangan balok dan tinta. */
  const warnai = useCallback(async (i: number, j: number) => {
    const m = q.current.tinta;
    const kunci = `${i}-${j}`;
    const ada = m.get(kunci);
    if (ada) return ada;
    const [isi, garis] = await Promise.all([muat(CAP[i].isi), muat(CAP[i].garis)]);
    const k = document.createElement('canvas');
    k.width = CAP[i].w + 8; k.height = CAP[i].h + 8;
    const satu = (im: HTMLImageElement, warna: string, kering: number, benih: number) => {
      const l = document.createElement('canvas'); l.width = CAP[i].w; l.height = CAP[i].h;
      const c = l.getContext('2d');
      if (!c) return l;
      c.drawImage(im, 0, 0, l.width, l.height);
      c.globalCompositeOperation = 'source-in'; c.fillStyle = warna; c.fillRect(0, 0, l.width, l.height);
      /* Bintik kering: tinta tidak pernah rata di seluruh balok. */
      c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000c';
      const r = acak(benih);
      for (let n = 0; n < kering; n++) c.fillRect(r() * l.width, r() * l.height, 1 + r() * 2.2, 1 + r() * 1.6);
      return l;
    };
    const c = k.getContext('2d');
    c?.drawImage(satu(isi, TINTA[j][1], 260, i + 1), 6, 5);
    c?.drawImage(satu(garis, TINTA[j][2], 420, i + 9), 2, 2);
    m.set(kunci, k);
    return k;
  }, []);

  /** Tekan satu jejak di semua ulangannya. `jeda` > 0 = merambat dari titik ketukan. */
  const tekan = useCallback((c: CanvasRenderingContext2D, k: HTMLCanvasElement, s: Jejak, w: number, h: number, jeda: number) => {
    const [A, B] = [w / 2, h / 2.2];
    const T = w * TINGGI;
    const L = (T * k.width) / k.height;
    const daftar: [number, number, number][] = [];
    for (let i = -1; i <= 2; i++) for (let j = -1; j <= 3; j++) {
      const [x, y] = [(i + s.x) * A, (j + s.y) * B + (i & 1 ? B / 2 : 0)];
      if (x > -L && x < w + L && y > -T && y < h + T) daftar.push([x, y, Math.hypot(x - (A + s.x * A), y - (B + s.y * B))]);
    }
    for (const [x, y, j] of daftar) {
      const cetak = () => c.drawImage(k, x - L / 2, y - T / 2, L, T);
      if (jeda && j > 1) q.current.jam.push(setTimeout(cetak, 60 + j * jeda)); else cetak();
    }
  }, []);

  const ulangi = useCallback(async (daftar: Jejak[], dasar: string) => {
    const [el, m] = [papan.current, q.current];
    const c = el?.getContext('2d');
    if (!el || !c || !m.w) return;
    const ke = ++m.ke;
    m.jam.forEach(clearTimeout); m.jam = [];
    const gambar = await Promise.all(daftar.map((s) => warnai(s.b, s.t))).catch(() => []);
    if (ke !== m.ke) return;
    const D = kerapatan();
    el.width = Math.round(m.w * D); el.height = Math.round(m.h * D);
    c.setTransform(D, 0, 0, D, 0, 0); c.imageSmoothingQuality = 'high';
    c.fillStyle = dasar; c.fillRect(0, 0, m.w, m.h);
    gambar.forEach((k, i) => tekan(c, k, daftar[i], m.w, m.h, 0));
  }, [warnai, tekan]);

  const kini = useRef({ jejak, dasar: KERTAS[kertas][1] as string });
  useEffect(() => { kini.current = { jejak, dasar: KERTAS[kertas][1] }; }, [jejak, kertas]);
  useEffect(() => {
    const [el, m] = [kotak.current, q.current];
    if (!el) return;
    let dekat = false;
    const ukur = () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!dekat || !w || (Math.abs(w - m.w) < 2 && Math.abs(h - m.h) < 2)) return;
      m.w = w; m.h = h;
      void ulangi(kini.current.jejak, kini.current.dasar);
    };
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { dekat = true; ukur(); } }, { rootMargin: '40% 0px' });
    const ro = new ResizeObserver(ukur);
    io.observe(el); ro.observe(el);
    return () => { io.disconnect(); ro.disconnect(); m.jam.forEach(clearTimeout); m.w = 0; };
  }, [ulangi]);
  useEffect(() => () => { if (hasil) URL.revokeObjectURL(hasil); }, [hasil]);

  const cetak = async (s: Jejak, px: number, py: number) => {
    const m = q.current;
    const c = papan.current?.getContext('2d');
    if (!c || !m.w) return;
    const ke = m.ke;
    const k = await warnai(s.b, s.t).catch(() => null);
    if (!k || ke !== m.ke) return;
    const diam = kurangiGerak();
    if (!diam) balok.current?.animate([{ transform: `translate(${px}px,${py - 26}px) scale(1.25)`, opacity: 0 }, { transform: `translate(${px}px,${py}px) scale(1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${px}px,${py}px) scale(.97)`, opacity: 1, offset: 0.48 }, { transform: `translate(${px + 8}px,${py - 34}px) scale(1.2)`, opacity: 0 }], { duration: 430, easing: 'ease-out' });
    m.jam.push(setTimeout(() => { cap(s.b); getar(12); tekan(c, k, s, m.w, m.h, diam ? 0 : 1.6); setJejak((x) => [...x, s]); }, diam ? 0 : 190));
  };
  const ketuk = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const [x, y] = [e.clientX - r.left, e.clientY - r.top];
    const [A, B] = [r.width / 2, r.height / 2.2];
    const i = Math.floor(x / A);
    const ay = y - (i & 1 ? B / 2 : 0);
    setKata('Bagus. Geser sedikit dan tambah balok lain, atau ganti tintanya.');
    void cetak({ x: x / A - i, y: ((ay / B) % 1 + 1) % 1, b, t }, x, y);
  };
  const contoh = () => {
    const awal = q.current.ke;
    setJejak([]); void ulangi([], KERTAS[kertas][1]).then(() => {
      if (q.current.ke !== awal + 1) return;
      CONTOH.forEach((s, i) => q.current.jam.push(setTimeout(() => { const { w, h } = q.current; void cetak(s, (s.x + 1) * (w / 2), s.y * (h / 2.2) + h / 4.4); }, i * 560)));
    });
    setKata('Ini resep kami: empat balok, empat tinta.');
  };
  const urung = () => { const x = jejak.slice(0, -1); setJejak(x); void ulangi(x, KERTAS[kertas][1]); cap(3); setKata(x.length ? 'Cetakan terakhir dihapus.' : 'Kertasnya kosong lagi.'); };
  const ganti = () => { const i = (kertas + 1) % KERTAS.length; setKertas(i); void ulangi(jejak, KERTAS[i][1]); setKata(`Kertas ${KERTAS[i][0]}.`); };
  const simpan = () => {
    const el = papan.current;
    if (!el) return;
    const [p, k] = [Math.round(el.width * 0.05), document.createElement('canvas')];
    k.width = el.width + p * 2; k.height = el.height + p * 2 + Math.round(el.width * 0.16);
    const c = k.getContext('2d');
    if (!c) return;
    const g = Math.round(p * 0.45);
    c.fillStyle = '#f8f0dd'; c.beginPath(); c.moveTo(0, 0);
    for (let x = 0; x < k.width; x += g * 2) { c.lineTo(x + g, g * 0.8); c.lineTo(Math.min(k.width, x + g * 2), 0); }
    c.lineTo(k.width, k.height);
    for (let x = k.width; x > 0; x -= g * 2) { c.lineTo(x - g, k.height - g * 0.8); c.lineTo(Math.max(0, x - g * 2), k.height); }
    c.closePath(); c.fill();
    c.drawImage(el, p, p + g);
    c.fillStyle = '#6d1829'; c.textAlign = 'center'; c.font = `400 ${Math.min(el.width * 0.07, (k.width - p * 3) / (nama.length + 8) / 0.58)}px 'DB Chonburi', Georgia, serif`;
    c.fillText(`Cetakan ${nama}`, k.width / 2, k.height - p - g * 0.6);
    k.toBlob((x) => { if (x) setHasil(URL.createObjectURL(x)); }, 'image/png');
    denting(2); setKata('Kertasnya sudah kering. Gambarnya siap di bawah.');
  };

  return (
    <div className="db-cetak tm-tanpa-ketuk">
      <div className="db-meja">
        <div ref={kotak} role="img" aria-label={`Kertas dinding buatan Anda, ${jejak.length} cetakan`} onClick={ketuk}>
          <canvas ref={papan} />
          <img ref={balok} src={BALOK.src} alt="" width={BALOK.w} height={BALOK.h} loading="lazy" draggable={false} />
        </div>
      </div>
      <div className="db-contoh db-polos db-alat">
        <div className="db-pilih" role="group" aria-label="Pilih balok">
          {CAP.map((x, i) => <button key={x.nama} type="button" aria-pressed={b === i} aria-label={x.nama} onClick={() => { setB(i); cap(i); setKata(`Balok ${x.nama.toLowerCase()}. Ketuk kertasnya.`); }}><img src={x.garis} alt="" width={x.w} height={x.h} loading="lazy" draggable={false} /></button>)}
        </div>
        <div className="db-pilih db-tinta" role="group" aria-label="Pilih tinta">
          {TINTA.map(([n, terang, gelap], i) => <button key={n} type="button" aria-pressed={t === i} aria-label={`Tinta ${n.toLowerCase()}`} onClick={() => { setT(i); cap(i + 2); setKata(`Tinta ${n.toLowerCase()}. Ketuk kertasnya.`); }}><i style={{ background: `linear-gradient(135deg, ${terang} 50%, ${gelap} 50%)` }} /></button>)}
        </div>
        <p className="db-ket" role="status">{kata}</p>
        <div className="db-baris">
          <button className="ad-tombol" type="button" disabled={!jejak.length} onClick={urung}>Hapus satu</button>
          <button className="ad-tombol" type="button" onClick={ganti}>Ganti kertas</button>
          <button className="ad-tombol" type="button" onClick={contoh}>Lihat contoh</button>
          <button className="ad-tombol ad-utama" type="button" onClick={simpan}>Simpan</button>
        </div>
        {hasil ? <figure key={hasil} className="db-hasil"><img src={hasil} alt={`Kertas dinding buatan ${nama}`} /><figcaption><a className="ad-tombol ad-utama" href={hasil} download="kertas-dinding-saya.png">Unduh gambarnya</a></figcaption></figure> : null}
      </div>
    </div>
  );
}
