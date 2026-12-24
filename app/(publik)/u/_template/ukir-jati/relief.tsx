'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useGulir } from '../laris/gulir';
import { kurangiGerak } from '../popup-jawa/gerak';
import { KOTAK_NAMA, susun, type Bentuk } from './bentuk';
import type { Ukiran } from './mesin';
import { antrekan, hurufSiap, rapat, siapkan } from './percetakan';

/* Ukiran yang diam: dicetak dua kali, dengan cahaya dari kiri dan dari kanan. Saat digulir, keduanya hanya
   dipudarkan silang, jadi cahayanya tampak bergeser tanpa menghitung ulang apa pun. */

const KIRI: [number, number] = [-0.72, -0.42];
const KANAN: [number, number] = [0.6, -0.62];
/** 'tunggu' = baru bergaris pensil, 'lihat' = dipahat saat terlihat, 'mulai' = dipahat sekarang. */
export type Pahatan = 'jadi' | 'tunggu' | 'lihat' | 'mulai';

/** Topeng papan nama: tepinya sudah jadi, hurufnya dibuka dari kiri ke kanan, baris demi baris. */
function topengNama(k: HTMLCanvasElement, w: number, h: number, baris: number, p: number) {
  const s = 0.5;
  if (!k.width || k.width !== Math.round(w * s)) { k.width = Math.round(w * s); k.height = Math.round(h * s); }
  const c = k.getContext('2d');
  if (!c) return;
  const [x, y, bw, bh] = [KOTAK_NAMA.x * s, KOTAK_NAMA.y * s, (w - 2 * KOTAK_NAMA.x) * s, (h - 2 * KOTAK_NAMA.y) * s];
  c.fillStyle = '#fff'; c.fillRect(0, 0, k.width, k.height); c.fillStyle = '#000'; c.fillRect(x, y, bw, bh);
  for (let i = 0; i < baris; i++) {
    const q = Math.max(0, Math.min(1, p * baris - i));
    if (!q) continue;
    const ke = x + bw * q * 1.12;
    const g = c.createLinearGradient(ke - 16, 0, ke, 0);
    g.addColorStop(0, '#fff'); g.addColorStop(1, '#000');
    c.fillStyle = q >= 1 ? '#fff' : g; c.fillRect(x, y + (bh / baris) * i, Math.min(bw, ke - x), bh / baris + 1);
  }
}

export default function Relief({ b, kelas = '', pahat = 'jadi', lama = 1700 }: { b: Bentuk; kelas?: string; pahat?: Pahatan; lama?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  const kunci = JSON.stringify(b);
  useEffect(() => {
    const k = el.current;
    if (!k) return;
    const isi = JSON.parse(kunci) as Bentuk;
    const [a, z] = [...k.querySelectorAll('canvas')];
    const topeng = isi.jenis === 'nama' ? document.createElement('canvas') : null;
    const mode = kurangiGerak() && pahat !== 'tunggu' ? 'jadi' : pahat;
    const s = { w: 0, h: 0, dekat: false, hidup: true, tampak: mode === 'mulai', mulai: false, bingkai: 0, u: null as Ukiran | null, titik: 1 };
    let batal = () => {};
    let jam: ReturnType<typeof setTimeout> | undefined;

    const satu = (p: number, langkah = 16) => {
      if (topeng && isi.jenis === 'nama') { topengNama(topeng, s.w, s.h, isi.baris.length, p); s.u?.topeng(topeng); s.u?.cetak(a, s.titik, { cahaya: KIRI, langkah }); return; }
      s.u?.cetak(a, s.titik, { cahaya: KIRI, pahat: Math.min(1, p * 1.45), jadi: Math.max(0, Math.min(1, (p - 0.62) / 0.38)), langkah });
    };
    const tutup = () => { batal = antrekan(() => { if (!s.hidup) return; s.u?.cetak(z, s.titik, { cahaya: KANAN }); s.u?.lepas(); s.u = null; k.classList.add('uj-lengkap'); }); };
    const gerakkan = () => {
      if (!s.u || !s.tampak || s.mulai || mode === 'tunggu' || mode === 'jadi') return;
      s.mulai = true;
      const t0 = performance.now();
      const langkah = (t: number) => { const p = Math.min(1, Math.max(0, (t - t0) / lama)); satu(p, p < 1 ? 8 : 16); if (p < 1) s.bingkai = requestAnimationFrame(langkah); else tutup(); };
      s.bingkai = requestAnimationFrame(langkah);
    };
    const buat = () => {
      const [w, h] = [k.offsetWidth, k.offsetHeight];
      if (!s.dekat || !w || !h || (Math.abs(w - s.w) < 2 && Math.abs(h - s.h) < 2)) return;
      s.w = w; s.h = h; s.titik = rapat(w, h);
      batal(); cancelAnimationFrame(s.bingkai); s.u?.lepas(); s.u = null;
      k.classList.remove('uj-lengkap');
      const huruf = isi.jenis === 'angka' || isi.jenis === 'nama' ? hurufSiap() : Promise.resolve();
      batal = antrekan(() => {
        return huruf.then(() => siapkan((bh, t) => susun(bh, w, h, t, isi), s.titik, isi.jenis === 'kisah' ? isi.gambar : undefined)).then((u) => {
          if (!s.hidup || w !== s.w || h !== s.h) { u.lepas(); return; }
          s.u = u;
          const jadi = mode === 'jadi' || s.mulai;
          satu(jadi ? 1 : 0);
          k.classList.add('uj-tercetak');
          if (jadi) tutup(); else gerakkan();
        }).catch(() => k.classList.add('uj-gagal'));
      });
    };
    const io = new IntersectionObserver((e) => { s.dekat = e[e.length - 1].isIntersecting; buat(); }, { rootMargin: '70% 0px' });
    const lihat = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { s.tampak = true; gerakkan(); lihat.disconnect(); } }, { threshold: 0.45 });
    const ro = new ResizeObserver(() => { clearTimeout(jam); jam = setTimeout(buat, 160); });
    io.observe(k); ro.observe(k);
    if (mode === 'lihat') lihat.observe(k);
    return () => { s.hidup = false; io.disconnect(); lihat.disconnect(); ro.disconnect(); clearTimeout(jam); cancelAnimationFrame(s.bingkai); batal(); s.u?.lepas(); };
  }, [kunci, pahat, lama]);
  const gambar = useCallback((p: number, e: HTMLElement) => { const k = e.lastElementChild as HTMLElement | null; if (k) k.style.opacity = kurangiGerak() ? '.35' : Math.max(0, Math.min(1, (p - 0.18) * 1.55)).toFixed(3); }, []);
  useGulir(el, gambar);
  return <span ref={el} className={`uj-relief ${kelas}`} aria-hidden="true"><canvas /><canvas /></span>;
}
