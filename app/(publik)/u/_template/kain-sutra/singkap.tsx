'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePembuka } from '../adat/akar';
import { desir } from './bunyi';
import { Halus, Jala } from './jala';
import { cicil, daftarkanKerja, sutraBersama, useBisaKain } from './kerja';
import { CAHAYA, type Rona } from './sutra';

/* Foto berselubung: selembar sutra menutup foto, lalu meluncur jatuh saat fotonya sampai di tengah layar.
   Tanpa WebGL atau bila gerak dikurangi, fotonya langsung terlihat. */
const [KIRI, ATAS, BAWAH] = [46, 40, 260];
const SELIMUT: Rona = { terang: [0.93, 0.895, 0.84], teduh: [0.5, 0.41, 0.33], kilau: 0.7 };
const [NX, NY] = [23, 24];

export default function Singkap({ children, kelas = '', arah = 1 }: { children: ReactNode; kelas?: string; /** 1 = jatuh ke kanan. */ arah?: 1 | -1 }) {
  const wadah = useRef<HTMLDivElement>(null);
  const el = useRef<HTMLCanvasElement>(null);
  const bisa = useBisaKain();
  const { fase } = usePembuka();
  const [usai, setUsai] = useState(false);
  const tutup = bisa && !usai && fase === 'selesai';
  useEffect(() => {
    const [kanvas, w] = [el.current, wadah.current]; const c = kanvas?.getContext('2d');
    if (!tutup || !kanvas || !w || !c) return;
    const [L, T] = [w.clientWidth, w.clientHeight]; const [W, H] = [L + KIRI * 2, T + ATAS + BAWAH];
    const skala = Math.min(window.devicePixelRatio || 1, 1.5);
    kanvas.width = Math.round(W * skala); kanvas.height = Math.round(H * skala);
    const [dx, dy] = [((L + 34) * 1.42) / (NX - 1), (T + 46) / (NY - 1)];
    const jala = new Jala({ nx: NX, ny: NY, dx, dy, gravitasi: 480, putaran: 6, lentur: 0.02 });
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) jala.taruh(j * NX + i, KIRI - 17 + (i / (NX - 1)) * (L + 34), ATAS - 18 + j * dy * 0.97 + (j === 0 ? Math.sin(i * 1.7) * 2 : 0), Math.sin(i * 1.3 + Math.sin(j * 0.2 + i * 0.3) * 0.7) * dx * 0.55 + 6);
    for (let i = 0; i < NX; i += 2) jala.m[i] = 0;
    const h = new Halus(NX, NY, 3);
    let [siap, lepas, umur, sisa, jarak, tersedia, hidup] = [false, false, 0, 0, 0, 0, true];
    const gambar = () => {
      const m = sutraBersama();
      if (!m) { setUsai(true); return; }
      const [a, b] = m.ukuran(W, H, skala);
      m.pakaiMotif(false); m.bersih(); m.gambar(h.hitung(jala.P, CAHAYA, 6), { rona: SELIMUT, kain: [dx * NX, dy * NY], bayang: 0.42 });
      c.clearRect(0, 0, a, b); c.drawImage(m.el, 0, 0, a, b, 0, 0, a, b);
    };
    /* Kain disiapkan sedikit demi sedikit saat fotonya hampir terlihat, bukan semuanya di awal. */
    const dekat = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      dekat.disconnect();
      cicil(() => {
        if (!hidup) return true;
        for (let i = 0; i < 8; i++) jala.langkah(1 / 60);
        tersedia += 8;
        gambar();
        return tersedia >= 40;
      });
    }, { rootMargin: '80% 0px' });
    dekat.observe(w);
    const io = new IntersectionObserver((e) => {
      const r = e[e.length - 1]; siap = r.isIntersecting; jarak = Math.abs(r.boundingClientRect.top + r.boundingClientRect.height / 2 - window.innerHeight / 2);
    }, { rootMargin: '-24% 0px -24% 0px', threshold: [0, 0.3, 0.6] });
    io.observe(w);
    const batal = daftarkanKerja({
      penting: () => (lepas ? 1e6 : siap && tersedia >= 40 ? 1e5 - jarak : 0),
      gambar: (dt) => {
        umur += dt; sisa += dt;
        if (!lepas) {
          if (umur < 0.35) return;
          lepas = true; umur = 0; desir(0.8);
          jala.angin = [arah * 300, 0, 260];
        }
        while (sisa >= 1 / 60) {
          sisa -= 1 / 60;
          const n = Math.floor(umur * 34);
          for (let i = 0; i < NX; i++) if ((arah > 0 ? i : NX - 1 - i) <= n) jala.m[i] = 1;
          jala.langkah(1 / 60);
        }
        gambar();
        if (umur > 1.05) kanvas.style.opacity = String(Math.max(0, 1 - (umur - 1.05) / 0.5));
        if (umur > 1.6) { setUsai(true); return false; }
      },
    });
    return () => { hidup = false; dekat.disconnect(); io.disconnect(); batal(); };
  }, [tutup, arah]);
  return (
    <div ref={wadah} className={`ks-singkap ${kelas}`}>
      {children}
      {tutup ? <canvas ref={el} className="ks-kain" aria-hidden="true" style={{ left: -KIRI, top: -ATAS, width: `calc(100% + ${KIRI * 2}px)`, height: `calc(100% + ${ATAS + BAWAH}px)` }} /> : null}
    </div>
  );
}
