'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { KUAS, PAHAT, SEMBUR_EMAS, SERPIH } from './aset';
import { acak, karya } from './bentuk';
import { denting, ketuk, serut, usap } from './bunyi';
import type { Susunan, Ukiran } from './mesin';
import { antrekan, napas, rapat, siapkan } from './percetakan';
import { Serpih } from './serpih';
import { Topeng } from './topeng';

/* Tamu memahat satu panel kecil, lalu menyepuhnya. Catnya hanya menempel di ukiran, bukan di dasar panel. */
const ALAT = [['pahat', 'Pahat'], ['emas', 'Emas'], ['merah', 'Merah'], ['hijau', 'Hijau']] as const;
type Alat = (typeof ALAT)[number][0];
const KODE: Record<Exclude<Alat, 'pahat'>, string> = { emas: '#f00', merah: '#0f0', hijau: '#00f' };
const MOTIF = ['Burung', 'Bunga', 'Sulur'];
const kanvas = (w: number, h: number) => { const k = document.createElement('canvas'); k.width = w; k.height = h; return k; };

/** Bentuk ukirannya saja: merah di peta cat menjadi bening penuh. */
function siluet(s: Susunan): HTMLCanvasElement {
  const k = kanvas(s.cat.width, s.cat.height);
  const c = k.getContext('2d');
  if (!c) return k;
  c.drawImage(s.cat, 0, 0);
  const d = c.getImageData(0, 0, k.width, k.height);
  for (let i = 0; i < d.data.length; i += 4) d.data[i + 3] = d.data[i];
  c.putImageData(d, 0, 0);
  return k;
}

export default function Sepuh({ nama }: { nama: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const papan = useRef<HTMLCanvasElement>(null);
  const beling = useRef<HTMLCanvasElement>(null);
  const tangan = useRef<HTMLImageElement>(null);
  const [motif, setMotif] = useState(0);
  const [alat, setAlat] = useState<Alat>('pahat');
  const [kata, setKata] = useState('Usap panelnya untuk memahat. Garis pensilnya sudah kami siapkan.');
  const [hasil, setHasil] = useState<string | null>(null);
  const q = useRef({ u: null as Ukiran | null, s: null as Susunan | null, t: null as Topeng | null, z: null as Serpih | null, warna: null as HTMLCanvasElement | null, topeng: null as HTMLCanvasElement | null, contoh: null as (() => HTMLCanvasElement) | null, titik: 1, w: 0, h: 0, jari: null as { x: number; y: number } | null, jauh: 0, bingkai: 0, gerak: 0, kotor: false });

  /** Tuang lapisan warna tamu ke peta cat, dipotong oleh bentuk ukirannya. */
  const tuang = () => {
    const m = q.current;
    const c = m.s?.cat.getContext('2d');
    if (!m.s || !c || !m.warna || !m.topeng) return;
    const l = kanvas(m.warna.width, m.warna.height);
    const d = l.getContext('2d');
    if (!d) return;
    d.drawImage(m.warna, 0, 0); d.globalCompositeOperation = 'destination-in'; d.drawImage(m.topeng, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, l.width, l.height); c.drawImage(l, 0, 0); c.restore();
    m.u?.perbarui('cat');
  };
  const gambar = useCallback((langkah = 9) => {
    const m = q.current;
    if (!m.u || !m.t || !papan.current) return;
    if (m.kotor) { m.kotor = false; tuang(); }
    m.u.topeng(m.t.el); m.u.cetak(papan.current, m.titik, { langkah });
  }, []);
  const minta = useCallback(() => { const m = q.current; if (!m.bingkai) m.bingkai = requestAnimationFrame(() => { m.bingkai = 0; gambar(); }); }, [gambar]);

  useEffect(() => {
    const [el, m, b] = [kotak.current, q.current, beling.current];
    if (!el || !b) return;
    let [hidup, dekat] = [true, false];
    m.z = new Serpih(b, SERPIH.map((x) => x.src));
    const buat = async () => {
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!dekat || !w || (Math.abs(w - m.w) < 2 && Math.abs(h - m.h) < 2)) return;
      m.w = w; m.h = h; m.titik = rapat(w, h);
      let contoh: (() => HTMLCanvasElement) | null = null;
      const u = await siapkan((bh, t) => { contoh = () => karya(bh, w, h, t, { motif }).cat; const s = karya(bh, w, h, t, { motif, polos: true }); m.s = s; return s; }, m.titik).catch(() => null);
      if (!u || !hidup || !m.s) { u?.lepas(); return; }
      const topeng = siluet(m.s);
      await napas();
      if (!hidup) { u.lepas(); return; }
      m.u?.lepas(); m.u = u; m.contoh = contoh; m.topeng = topeng; m.warna = kanvas(m.s.cat.width, m.s.cat.height); m.t = new Topeng(w, h); m.kotor = true;
      gambar(); el.setAttribute('data-siap', '');
    };
    const io = new IntersectionObserver((e) => { dekat = e[e.length - 1].isIntersecting; antrekan(buat); }, { rootMargin: '40% 0px' });
    const ro = new ResizeObserver(() => { void buat(); });
    io.observe(el); ro.observe(el);
    return () => { hidup = false; io.disconnect(); ro.disconnect(); cancelAnimationFrame(m.bingkai); cancelAnimationFrame(m.gerak); m.bingkai = 0; m.gerak = 0; m.u?.lepas(); m.u = null; m.w = 0; m.z?.lepas(); };
  }, [motif, gambar]);
  useEffect(() => () => { if (hasil) URL.revokeObjectURL(hasil); }, [hasil]);

  const kuas = (x: number, y: number, warna: string, r: number) => {
    const m = q.current;
    const c = m.warna?.getContext('2d');
    if (!c || !m.warna) return;
    const f = m.warna.width / m.w;
    c.fillStyle = warna; c.beginPath(); c.ellipse(x * f, y * f, r * f, r * 0.7 * f, 0.6, 0, 6.3); c.fill();
    m.kotor = true;
  };
  const letak = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const kerja = (p: { x: number; y: number }, dari: { x: number; y: number }) => {
    const m = q.current;
    if (!m.t || m.gerak) return;
    const [dx, dy] = [p.x - dari.x, p.y - dari.y];
    const j = Math.hypot(dx, dy);
    const n = Math.max(1, Math.ceil(j / 8));
    for (let i = 1; i <= n; i++) { const [x, y] = [dari.x + (dx * i) / n, dari.y + (dy * i) / n]; if (alat === 'pahat') m.t.pahat(x, y, 27, Math.atan2(dy, dx), 1.2); else kuas(x, y, KODE[alat], 13); }
    m.jauh += j;
    if (m.jauh > 34) { m.jauh = 0; getar(4); if (alat === 'pahat') { m.z?.ledak(p.x, p.y, dx, dy, 3); serut(Math.floor(p.x / 40)); } else usap(); }
    if (tangan.current) tangan.current.style.transform = `translate3d(${p.x}px,${p.y}px,0) rotate(24deg)`;
    minta();
  };
  const tekan = (e: PointerEvent<HTMLDivElement>) => { const p = letak(e); q.current.jari = p; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.setAttribute('data-kerja', ''); if (alat === 'pahat') ketuk(); kerja({ x: p.x + 1, y: p.y }, p); };
  const geser = (e: PointerEvent<HTMLDivElement>) => { const m = q.current; if (!m.jari) return; const p = letak(e); kerja(p, m.jari); m.jari = p; };
  const lepas = (e: PointerEvent<HTMLDivElement>) => { q.current.jari = null; e.currentTarget.removeAttribute('data-kerja'); if (alat === 'pahat' && (q.current.t?.luas ?? 0) > 0.6) setKata('Ukirannya sudah muncul. Pilih warna, lalu sepuh daunnya.'); };

  const selesaikan = () => {
    const m = q.current;
    if (!m.t || !m.u || m.gerak || !m.contoh) return;
    const r = acak(motif + 3);
    const titik = Array.from({ length: 150 }, () => ({ x: r() * m.w, y: r() * m.h })).sort((a, b) => a.x + a.y - b.x - b.y + (r() - 0.5) * 90);
    const contoh = m.contoh();
    let ke = 0;
    const t0 = performance.now();
    const satu = (t: number) => {
      const p = kurangiGerak() ? 1 : Math.min(1, Math.max(0, (t - t0) / 1500));
      while (ke < titik.length * p) { const s = titik[ke++]; m.t?.pahat(s.x, s.y, 46); if (ke % 8 === 0) { m.z?.ledak(s.x, s.y, 0.4, -0.6, 2); ketuk(ke); } }
      if (p >= 1) {
        /* Bagian yang belum diwarnai tamu mengikuti contoh kami; yang sudah ia warnai tetap miliknya. */
        const c = m.warna?.getContext('2d');
        if (c) { c.globalCompositeOperation = 'destination-over'; c.drawImage(contoh, 0, 0); c.globalCompositeOperation = 'source-over'; }
        m.t?.penuh(); m.kotor = true; m.gerak = 0; gambar(16); denting(1); sembur(kotak.current, SEMBUR_EMAS, { x: 50, y: 45, n: 18, jauh: 150 });
        setKata('Panel Anda selesai. Simpan gambarnya, atau coba motif lain.');
        return;
      }
      gambar(); m.gerak = requestAnimationFrame(satu);
    };
    m.gerak = requestAnimationFrame(satu);
  };
  const ganti = () => { q.current.w = 0; setHasil(null); setAlat('pahat'); setMotif((x) => (x + 1) % MOTIF.length); setKata('Papan baru. Usap untuk memahat.'); ketuk(); };
  const simpan = () => {
    const [m, el] = [q.current, papan.current];
    if (!m.u || !el) return;
    gambar(16);
    const k = kanvas(el.width + 60, el.height + 150);
    const c = k.getContext('2d');
    if (!c) return;
    c.fillStyle = '#f4ead6'; c.fillRect(0, 0, k.width, k.height); c.drawImage(el, 30, 30);
    c.strokeStyle = '#8c5a22'; c.lineWidth = 3; c.strokeRect(16, 16, k.width - 32, k.height - 32);
    c.fillStyle = '#3a2010'; c.textAlign = 'center'; c.font = `700 ${Math.min(46, (k.width - 80) / (nama.length + 8) / 0.5)}px 'UJ Almendra', Georgia, serif`; c.fillText(`Ukiran ${nama}`, k.width / 2, k.height - 54);
    k.toBlob((x) => { if (x) setHasil(URL.createObjectURL(x)); }, 'image/png');
    denting(3); setKata('Gambarnya siap di bawah.');
  };

  return (
    <div className="uj-sepuh tm-tanpa-ketuk">
      <div className="uj-meja">
        <div ref={kotak} role="img" aria-label={`Panel ukir motif ${MOTIF[motif].toLowerCase()}: usap untuk memahat dan menyepuh`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
          <canvas ref={papan} /><canvas ref={beling} className="uj-beling" />
          <img ref={tangan} className="uj-pahat" src={(alat === 'pahat' ? PAHAT : KUAS).src} alt="" width={(alat === 'pahat' ? PAHAT : KUAS).w} height={(alat === 'pahat' ? PAHAT : KUAS).h} loading="lazy" draggable={false} />
        </div>
      </div>
      <div className="uj-alat" role="group" aria-label="Pilih alat">
        {ALAT.map(([k, n]) => <button key={k} type="button" aria-pressed={alat === k} className={`uj-warna-${k}`} onClick={() => { setAlat(k); ketuk(2); setKata(k === 'pahat' ? 'Usap panelnya untuk memahat.' : `${n} siap. Usap daun yang sudah terpahat.`); }}><i aria-hidden="true" />{n}</button>)}
      </div>
      <p className="uj-ket" role="status">{kata}</p>
      <div className="ad-baris uj-tengahkan">
        <button className="ad-tombol" type="button" onClick={selesaikan}>Selesaikan</button>
        <button className="ad-tombol" type="button" onClick={ganti}>Motif lain</button>
        <button className="ad-tombol ad-utama" type="button" onClick={simpan}>Simpan karya</button>
      </div>
      {hasil ? <figure key={hasil} className="uj-hasil"><img src={hasil} alt={`Panel ukir buatan ${nama}`} /><figcaption><a className="ad-tombol ad-utama" href={hasil} download="ukiran-saya.png">Unduh gambarnya</a></figcaption></figure> : null}
    </div>
  );
}
