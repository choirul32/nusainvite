'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { diDalam, type Titik } from '../retak-emas/retak';
import { BAKUNG, HELAI, KUPU, MAWAR, PIPIT, TULIP } from './aset';
import { jadi, letak, sapu, susun, tik } from './bunyi';
import { kerapatan } from './cetak';
import { acak, garisTepi, jejak, lukisBidang, muatIsi, type Isi, type Peti } from './kuas';
import { muat } from './muat';

/* Tamu menyusun lukisannya sendiri: bidang dan benda kecil digeser, diketuk untuk diputar, lalu disimpan sebagai
   gambar. Kanvas hanya digambar ulang saat ada yang bergerak. */
const ISI: Isi[] = ['liku', '#b4512f', 'daun', 'ketupat', '#1d2c4d', 'jalur', '#e2b04a', 'arsir', 'segi', '#d69f95', 'papan', 'rumput', 'tulang', '#ecdfc4'];
const BENDA = [TULIP, PIPIT, BAKUNG, KUPU, MAWAR, HELAI];
type Buah = { p: Titik[]; gambar: HTMLCanvasElement; r0: number; x: number; y: number; r: number; tx: number; ty: number; tr: number };
const [L, T] = [360, 420];

/** Cetak satu potongan sekali ke kanvas kecilnya sendiri. */
function potongan(i: number, peti: Peti, benda: (HTMLImageElement | null)[]): Pick<Buah, 'p' | 'gambar' | 'r0'> | null {
  const r = acak(i * 7 + 3);
  const D = kerapatan() * 1.25;
  const k = document.createElement('canvas');
  const im = i >= 9 ? benda[i - 9] : null;
  const u = im ? 122 : 128 + r() * 74;
  const r0 = u * 0.62 + 12;
  k.width = k.height = Math.round(r0 * 2 * D);
  const c = k.getContext('2d');
  if (!c || (i >= 9 && !im)) return null;
  c.setTransform(D, 0, 0, D, r0 * D, r0 * D);
  c.shadowColor = 'rgba(16,8,20,.5)'; c.shadowBlur = 8 * D; c.shadowOffsetY = 4 * D;
  if (im) {
    const f = u / Math.max(im.naturalWidth, im.naturalHeight);
    const [w, h] = [im.naturalWidth * f, im.naturalHeight * f];
    c.drawImage(im, -w / 2, -h / 2, w, h);
    return { gambar: k, r0, p: [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] };
  }
  const n = 3 + (i % 3);
  const p = Array.from({ length: n }, (_, j): Titik => { const a = (j / n) * 6.283 + r() * 0.7; const s = u * (0.42 + r() * 0.2); return [Math.cos(a) * s, Math.sin(a) * s * 0.82]; });
  jejak(c, p); c.fillStyle = '#333'; c.fill(); c.shadowColor = 'transparent';
  lukisBidang(c, p, { isi: ISI[i % ISI.length], peti, i, lebar: 92 });
  garisTepi(c, p, r, 3.6, '#17121c', 0.08);
  return { gambar: k, r0, p };
}

export default function Karya({ nama }: { nama: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const m = useRef({ buah: [] as Buah[], cat: null as HTMLImageElement | null, bingkai: 0, ambil: null as { i: number; dx: number; dy: number; x: number; y: number; geser: boolean } | null, benih: 3 });
  const [pesan, setPesan] = useState('Geser bidangnya. Ketuk untuk memutar.');

  const lukis = useCallback((c: CanvasRenderingContext2D, f: number) => {
    const { buah, cat, ambil } = m.current;
    c.setTransform(f, 0, 0, f, 0, 0);
    c.fillStyle = '#efe1c6'; c.fillRect(0, 0, L, T);
    if (cat) { c.globalCompositeOperation = 'multiply'; c.drawImage(cat, 0, 0, T, T); c.globalCompositeOperation = 'source-over'; }
    buah.forEach((b, i) => { c.save(); c.translate(b.x, b.y); c.rotate(b.r); const s = ambil?.i === i && ambil.geser ? 1.07 : 1; c.scale(s, s); c.drawImage(b.gambar, -b.r0, -b.r0, b.r0 * 2, b.r0 * 2); c.restore(); });
  }, []);
  const segar = useCallback(() => {
    const q = m.current;
    if (q.bingkai) return;
    const langkah = () => {
      const k = kanvas.current;
      const c = k?.getContext('2d');
      if (!k || !c) { q.bingkai = 0; return; }
      let gerak = Boolean(q.ambil);
      const u = kurangiGerak() ? 1 : 0.2;
      for (const b of q.buah) { b.x += (b.tx - b.x) * u; b.y += (b.ty - b.y) * u; b.r += (b.tr - b.r) * u; if (Math.abs(b.tx - b.x) + Math.abs(b.ty - b.y) > 0.2 || Math.abs(b.tr - b.r) > 0.004) gerak = true; }
      lukis(c, k.width / L);
      q.bingkai = gerak ? requestAnimationFrame(langkah) : 0;
    };
    q.bingkai = requestAnimationFrame(langkah);
  }, [lukis]);
  const kocok = useCallback(() => {
    const q = m.current;
    const r = acak(q.benih++);
    q.buah.forEach((b, i) => { const j = (i * 7 + q.benih) % 15; b.tx = 52 + (j % 4) * 85 + (r() - 0.5) * 46; b.ty = 62 + Math.floor(j / 4) * 98 + (r() - 0.5) * 50; b.tr = b.r + (r() - 0.5) * 3; if (i >= 9) b.tr = (r() - 0.5) * 0.9; });
    segar();
  }, [segar]);

  useEffect(() => {
    const k = kanvas.current;
    if (!k) return;
    const q = m.current;
    let hidup = true;
    const io = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      io.disconnect();
      void Promise.all([muatIsi(ISI), ...BENDA.map((b) => muat(b.src))]).then(([peti, ...benda]) => {
        if (!hidup) return;
        const D = kerapatan();
        k.width = Math.round(k.clientWidth * D); k.height = Math.round((k.clientWidth * D * T) / L);
        q.cat = (peti as Peti).cat ?? null;
        q.buah = Array.from({ length: 15 }, (_, i) => potongan(i, peti as Peti, benda as (HTMLImageElement | null)[])).filter((x) => x !== null).map((x) => ({ ...x, x: L / 2, y: T / 2, r: 0, tx: L / 2, ty: T / 2, tr: 0 }));
        kocok();
      });
    }, { rootMargin: '30% 0px' });
    io.observe(k);
    return () => { hidup = false; io.disconnect(); cancelAnimationFrame(q.bingkai); q.bingkai = 0; q.buah = []; };
  }, [kocok]);

  const di = (e: PointerEvent<HTMLCanvasElement>): [number, number] => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * L, ((e.clientY - r.top) / r.height) * T]; };
  const tekan = (e: PointerEvent<HTMLCanvasElement>) => {
    const q = m.current;
    const [x, y] = di(e);
    for (let i = q.buah.length - 1; i >= 0; i--) {
      const b = q.buah[i];
      const [c, s] = [Math.cos(-b.r), Math.sin(-b.r)];
      const [u, v] = [x - b.x, y - b.y];
      if (!diDalam(b.p, u * c - v * s, u * s + v * c)) continue;
      q.buah.push(...q.buah.splice(i, 1));
      q.ambil = { i: q.buah.length - 1, dx: b.x - x, dy: b.y - y, x, y, geser: false };
      e.currentTarget.setPointerCapture(e.pointerId);
      tik(i); segar();
      return;
    }
  };
  const geser = (e: PointerEvent<HTMLCanvasElement>) => {
    const { ambil, buah } = m.current;
    if (!ambil) return;
    const [x, y] = di(e);
    if (!ambil.geser && Math.hypot(x - ambil.x, y - ambil.y) > 6) { ambil.geser = true; sapu(ambil.i); }
    if (!ambil.geser) return;
    const b = buah[ambil.i];
    b.tx = Math.max(10, Math.min(L - 10, x + ambil.dx)); b.ty = Math.max(10, Math.min(T - 10, y + ambil.dy));
    b.x = b.tx; b.y = b.ty;
  };
  const lepas = (batal: boolean) => {
    const q = m.current;
    if (!q.ambil) return;
    const b = q.buah[q.ambil.i];
    if (!q.ambil.geser && !batal) b.tr += Math.PI / 4;
    letak(q.ambil.i); getar(8);
    q.ambil = null; segar();
    setPesan(`Karya ${nama}. Bagus sekali.`);
  };
  const simpan = () => {
    const k = document.createElement('canvas');
    const f = 3;
    k.width = L * f; k.height = (T + 54) * f;
    const c = k.getContext('2d');
    if (!c) return;
    c.fillStyle = '#f8efdd'; c.fillRect(0, 0, k.width, k.height);
    lukis(c, f);
    c.setTransform(f, 0, 0, f, 0, 0);
    c.fillStyle = '#f8efdd'; c.fillRect(0, T, L, 54);
    c.fillStyle = '#1d2c4d'; c.textAlign = 'center'; c.font = "22px 'TK Cantora', Georgia, serif";
    c.fillText(`Karya ${nama}`, L / 2, T + 34, L - 40);
    k.toBlob((b) => {
      if (!b) { setPesan('Gambarnya belum bisa disimpan di peramban ini.'); return; }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'lukisan-taman.png'; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      setPesan('Lukisan Anda tersimpan.'); jadi();
    });
  };
  return (
    <div className="tk-karya tm-tanpa-ketuk">
      <canvas ref={kanvas} role="img" aria-label="Kanvas berisi bidang warna yang bisa disusun" onPointerDown={tekan} onPointerMove={geser} onPointerUp={() => lepas(false)} onPointerCancel={() => lepas(true)} />
      <p className="tk-ket" role="status">{pesan}</p>
      <div className="ad-baris tk-tengahkan">
        <button className="ad-tombol" type="button" onClick={() => { kocok(); susun(); setPesan('Susunan baru. Ubah sesuka Anda.'); }}>Acak lagi</button>
        <button className="ad-tombol ad-utama" type="button" onClick={simpan}>Simpan lukisannya</button>
      </div>
    </div>
  );
}
