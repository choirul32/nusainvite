'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { PAPAN, SEMBUR } from './aset';
import { BAKI, CONTOH, GAMBAR, L, NAMA, Pres, T, type Jenis } from './buket-mesin';
import { denting, kayu, petikan, tekan as bunyiTekan } from './bunyi';
import Kartu from './kartu';

type Tahap = 'susun' | 'pres' | 'jadi';

/** Permainan: tamu menyusun bunga di kertas isap, mempresnya, mengangkatnya ke jendela, lalu boleh menyimpannya. */
export default function Buket({ nama }: { nama: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const m = useRef({ p: null as Pres | null, jari: null as { dx: number; dy: number } | null, jam: [] as ReturnType<typeof setTimeout>[], bingkai: 0, ke: 0 });
  const [tahap, setTahap] = useState<Tahap>('susun');
  const [banyak, setBanyak] = useState(0);
  const [terang, setTerang] = useState(false);
  const [hasil, setHasil] = useState<string | null>(null);

  useEffect(() => {
    const [el, q] = [kanvas.current, m.current];
    const c = el?.getContext('2d');
    if (!el || !c) return;
    const p = new Pres(c); q.p = p;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); p.siapkan().catch(() => {}); } }, { rootMargin: '60% 0px' });
    io.observe(el);
    return () => { io.disconnect(); q.jam.forEach(clearTimeout); q.jam = []; cancelAnimationFrame(q.bingkai); q.bingkai = 0; q.p = null; };
  }, []);

  const jalan = useCallback((ms: number, f: (p: number) => void) => {
    const q = m.current;
    cancelAnimationFrame(q.bingkai);
    if (kurangiGerak()) { f(1); return; }
    const t0 = performance.now();
    const satu = (t: number) => { const p = Math.min(1, Math.max(0, (t - t0) / ms)); f(p); q.bingkai = p < 1 ? requestAnimationFrame(satu) : 0; };
    q.bingkai = requestAnimationFrame(satu);
  }, []);

  const tambah = (j: Jenis) => {
    const [p, q] = [m.current.p, m.current];
    if (!p) return;
    const i = q.ke++;
    petikan(i); getar(6);
    /* Letak awalnya menyebar seperti kipas miring supaya bunga baru tidak menutupi yang lama. */
    const r = ((i * 0.618) % 1) * 1.3 - 0.65;
    const besar = j[0] === 't';
    void p.tambah({ j, x: L / 2 + Math.sin(r) * (besar ? 190 : 150), y: besar ? 430 : 520 + ((i * 97) % 170) - 60, r: besar ? r : r * 1.6, s: 1 }).then(() => setBanyak(p.isi.length)).catch(() => {});
  };
  const titik = (e: PointerEvent<HTMLCanvasElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * L, ((e.clientY - r.top) / r.height) * T]; };
  const tekan = (e: PointerEvent<HTMLCanvasElement>) => {
    const { p } = m.current;
    if (!p || tahap !== 'susun') return;
    const [x, y] = titik(e); const i = p.di(x, y);
    if (i >= 0) { const [b] = p.isi.splice(i, 1); p.isi.push(b); p.pilih = p.isi.length - 1; m.current.jari = { dx: b.x - x, dy: b.y - y }; e.currentTarget.setPointerCapture(e.pointerId); getar(5); } else p.pilih = -1;
    p.gambar();
  };
  const geser = (e: PointerEvent<HTMLCanvasElement>) => {
    const { p, jari } = m.current;
    if (!p || !jari) return;
    const [x, y] = titik(e);
    p.pindah(x + jari.dx, y + jari.dy);
  };
  const lepas = () => { m.current.jari = null; };
  const ubah = (f: (p: Pres) => void) => { const { p } = m.current; if (!p) return; if (p.pilih < 0) p.pilih = p.isi.length - 1; if (p.pilih < 0) return; f(p); p.gambar(); setBanyak(p.isi.length); petikan(3); };
  const putar = () => ubah((p) => { p.isi[p.pilih].r += Math.PI / 8; });
  const buang = () => ubah((p) => { p.isi.splice(p.pilih, 1); p.pilih = p.isi.length - 1; });
  const contoh = () => {
    const [p, q] = [m.current.p, m.current];
    if (!p) return;
    q.jam.forEach(clearTimeout); p.isi = []; p.pilih = -1; p.gambar();
    q.jam = CONTOH.map((b, i) => setTimeout(() => { if (i % 3 === 0) petikan(i); void p.tambah({ ...b }).then(() => { if (i === CONTOH.length - 1) { p.pilih = -1; p.gambar(); } setBanyak(p.isi.length); }).catch(() => {}); }, kurangiGerak() ? 0 : i * 70));
  };
  const pres = () => {
    const [p, q] = [m.current.p, m.current];
    if (!p || !p.isi.length) return;
    q.jam.forEach(clearTimeout); p.pilih = -1; p.gambar(); setTahap('pres'); setHasil(null); kayu();
    const jeda = kurangiGerak() ? 0 : 1;
    q.jam = [
      setTimeout(() => { bunyiTekan(); getar([24, 40, 30]); p.rebah = 1; p.gambar(); }, 620 * jeda),
      setTimeout(kayu, 1050 * jeda),
      setTimeout(() => { setTahap('jadi'); denting(1); }, 1750 * jeda),
    ];
  };
  const jendela = () => {
    const { p } = m.current;
    if (!p) return;
    const [awal, tuju] = [p.cahaya, terang ? 0 : 1];
    setTerang(!terang); denting(terang ? 0 : 3);
    jalan(900, (t) => { p.cahaya = awal + (tuju - awal) * t * t * (3 - 2 * t); p.gambar(); });
    if (!terang) sembur(kanvas.current?.parentElement ?? null, SEMBUR, { x: 50, y: 40, n: 14, jauh: 150 });
  };
  const ulang = () => { const { p } = m.current; if (!p) return; p.rebah = 0; p.cahaya = 0; p.pilih = -1; p.gambar(); setTerang(false); setTahap('susun'); setHasil(null); petikan(1); };
  const simpan = () => {
    const [k, { p }] = [kanvas.current, m.current];
    if (!k || !p) return;
    p.gambar(false);
    const o = document.createElement('canvas'); o.width = 1080; o.height = 1500;
    const c = o.getContext('2d');
    if (!c) return;
    c.fillStyle = '#fbf6e9'; c.fillRect(0, 0, 1080, 1500);
    c.imageSmoothingQuality = 'high'; c.drawImage(k, 60, 60, 960, 1200);
    c.strokeStyle = '#8a7a58'; c.lineWidth = 2; c.strokeRect(60, 60, 960, 1200);
    c.textAlign = 'center'; c.fillStyle = '#5c2a52'; c.font = "400 58px 'HB Vidaloka', Georgia, serif"; c.fillText(`Buket pres ${nama}`, 540, 1362, 940);
    c.fillStyle = '#2f3a2c'; c.font = "400 32px 'HB Buenard', Georgia, serif"; c.fillText('Disusun di undangan kami', 540, 1420);
    setHasil(o.toDataURL('image/jpeg', 0.9)); denting(3);
  };

  const kata = tahap === 'pres' ? 'Papannya menekan.' : tahap === 'jadi' ? (terang ? 'Lihat uratnya. Cahaya menembus kelopaknya.' : 'Bunganya sudah rebah. Angkat ke jendela, atau simpan.') : banyak ? 'Geser bunganya, putar yang terpilih, lalu pres.' : 'Pilih bunga dari baki, atau mulai dari contoh kami.';
  return (
    <div className="hb-buket">
      <div className={`hb-meja tm-tanpa-ketuk hb-tahap-${tahap}`}>
        <canvas ref={kanvas} width={L} height={T} role="img" aria-label={`Kertas isap berisi ${banyak} bunga`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas} />
        <span className="hb-tindih" aria-hidden="true"><img src={PAPAN.src} alt="" width={PAPAN.w} height={PAPAN.h} loading="lazy" draggable={false} /></span>
      </div>
      <Kartu pasang="klip" kelas="hb-baki">
        {tahap === 'jadi' ? null : <ul aria-label="Bunga">{BAKI.map((j) => <li key={j}><button type="button" aria-label={`Tambah ${NAMA[j]}`} disabled={tahap !== 'susun' || banyak >= 26} onClick={() => tambah(j)}><img src={GAMBAR[j].src} alt="" width={GAMBAR[j].w} height={GAMBAR[j].h} loading="lazy" draggable={false} /></button></li>)}</ul>}
        <p className="tm-ket" role="status">{kata}</p>
        <div className="ad-baris">
          {tahap === 'jadi' ? (
            <>
              <button key="jendela" className="ad-tombol ad-utama" type="button" onClick={jendela}>{terang ? 'Letakkan lagi' : 'Angkat ke jendela'}</button>
              <button key="simpan" className="ad-tombol" type="button" onClick={simpan}>Simpan gambarnya</button>
              <button key="ulang" className="ad-tombol" type="button" onClick={ulang}>Susun lagi</button>
            </>
          ) : (
            <>
              <button key="pres" className="ad-tombol ad-utama" type="button" disabled={!banyak || tahap !== 'susun'} onClick={pres}>Pres bunganya</button>
              <button key="putar" className="ad-tombol" type="button" disabled={!banyak || tahap !== 'susun'} onClick={putar}>Putar</button>
              <button key="buang" className="ad-tombol" type="button" disabled={!banyak || tahap !== 'susun'} onClick={buang}>Buang</button>
              <button key="contoh" className="ad-tombol" type="button" disabled={tahap !== 'susun'} onClick={contoh}>Pakai contoh</button>
            </>
          )}
        </div>
        {hasil ? <figure className="hb-hasil"><img src={hasil} alt={`Buket pres ${nama}`} /><a className="ad-tombol ad-utama" href={hasil} download="buket-pres.jpg">Unduh gambarnya</a></figure> : null}
      </Kartu>
    </div>
  );
}
