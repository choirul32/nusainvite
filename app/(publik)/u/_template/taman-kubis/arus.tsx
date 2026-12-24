'use client';

import { useEffect, useRef } from 'react';
import { usePembuka } from '../adat/akar';
import { kurangiGerak } from '../popup-jawa/gerak';
import { LUKISAN } from './aset';
import { BidangGl, type LetakBidang } from './bidang-gl';
import { BANYAK, type NamaLukis } from './bidang-lukis';
import { datang, jepit, terbang, wadah, type Kotak } from './gerak';
import { muat } from './muat';

/* Delapan puluh bidang yang sama mengalir dari satu lukisan ke lukisan berikutnya mengikuti guliran. Kanvasnya
   menempel di layar, di atas latar bagian dan di bawah kertas tulisan. Saat diam, yang terlihat gambar biasa di
   halaman (ikut bergulir tanpa goyah) dan kanvasnya kosong. Tanpa WebGL semua lukisan langsung utuh. */

type Titik = { el: HTMLElement; nama: NamaLukis; k: Kotak; /** Guliran saat lukisannya tuntas dan saat mulai bubar. */ tiba: number; pergi: number };
/** Bagian layar tempat pusat lukisan berada saat tuntas dan saat mulai bubar. */
const [TIBA, PERGI] = [0.6, 0.27];

export default function Arus() {
  const tempat = useRef<HTMLDivElement>(null);
  const { fase } = usePembuka();
  useEffect(() => {
    const el = tempat.current;
    const main = el?.parentElement;
    if (!el || !main || fase !== 'selesai' || kurangiGerak()) return;
    const k = document.createElement('canvas');
    const gl = BidangGl.buat(k);
    if (!gl) return;
    el.append(k);
    main.classList.add('tk-mengalir');
    let [l, t, bingkai, hidup, kosong] = [1, 1, 0, true, true];
    let titik: Titik[] = [];
    const siap = new Map<string, HTMLImageElement>();
    const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(gambar); };
    const siapkan = (n?: NamaLukis) => { if (n && !siap.has(n)) void muat(LUKISAN[n].src).then((im) => { if (im && hidup) { siap.set(n, im); minta(); } }); };
    const ukur = () => {
      l = document.documentElement.clientWidth; t = window.innerHeight;
      gl.ukuran(l, t, Math.min(1.6, window.devicePixelRatio || 1));
      const y0 = window.scrollY;
      const akhir = document.documentElement.scrollHeight - t;
      titik = [...main.querySelectorAll<HTMLElement>('[data-lukis]')].map((e) => {
        const r = e.getBoundingClientRect();
        const c = r.top + y0 + r.height / 2;
        const tiba = Math.min(akhir - 4, c - t * TIBA);
        return { el: e, nama: e.dataset.lukis as NamaLukis, k: { x: r.left, y: r.top + y0, w: r.width, h: r.height }, tiba, pergi: Math.max(tiba + 30, c - t * PERGI) };
      });
      if (titik.length) titik[titik.length - 1].pergi = Infinity;
      minta();
    };
    const tampil = (i: number) => titik.forEach((q, j) => q.el.classList.toggle('tk-ada', j === i));
    const pasang = (n: NamaLukis) => { const im = siap.get(n); if (im && !gl.punya(n)) gl.pasang(n, im); return Boolean(im); };
    function gambar() {
      bingkai = 0;
      const s = window.scrollY;
      const i = titik.findIndex((q) => s < q.pergi);
      if (i < 0) return;
      const [b, a] = [titik[i], titik[i - 1]];
      siapkan(b.nama); siapkan(titik[i + 1]?.nama);
      /* Dipasang selagi diam, supaya bingkai pertama saat terbang tidak tersendat. */
      pasang(b.nama); if (titik[i + 1]) pasang(titik[i + 1].nama);
      if (s >= b.tiba) { tampil(i); if (!kosong) { gl!.bersih(); kosong = true; } return; }
      const geser = (q: Titik): Kotak => ({ ...q.k, y: q.k.y - s });
      const jarak = a ? b.tiba - a.pergi : Infinity;
      const ujung = t * 0.85;
      let o: LetakBidang | null = null;
      /** Lukisan yang tetap utuh bila gambarnya belum siap diterbangkan. */ let utuh = -1;
      gl!.mulai();
      if (a && jarak < t * 1.7) {
        const p = (s - a.pergi) / Math.max(1, jarak);
        siapkan(a.nama);
        if (pasang(a.nama) && pasang(b.nama)) {
          o = wadah(a.nama, b.nama);
          const [ka, kb] = [geser(a), geser(b)];
          for (let j = 0; j < BANYAK; j++) { terbang(o, j, ka, kb, p, l); gl!.bidang(o); }
          gl!.selesai(a.nama, b.nama);
        } else utuh = p < 0.5 ? i - 1 : i;
      } else {
        /* Jaraknya jauh (ada bagian tanpa lukisan di antaranya): bubar dulu, berkumpul lagi menjelang tiba. */
        const pulang = b.tiba - s < ujung;
        const q = pulang ? b : a;
        const p = pulang ? 1 - (b.tiba - s) / ujung : a ? 1 - (s - a.pergi) / ujung : 0;
        if (q) siapkan(q.nama);
        if (q && p > 0 && !pasang(q.nama)) utuh = pulang ? i : i - 1;
        else if (q && p > 0) {
          o = wadah(q.nama, q.nama);
          const kq = geser(q);
          for (let j = 0; j < BANYAK; j++) { datang(o, j, kq, jepit(p), l); gl!.bidang(o); }
          gl!.selesai(q.nama, q.nama);
        }
      }
      tampil(o ? -1 : utuh);
      if (o) kosong = false; else { if (!kosong) { gl!.bersih(); kosong = true; } }
      gl!.sisakan([a?.nama, b.nama, titik[i + 1]?.nama].filter(Boolean) as string[]);
    }
    const ro = new ResizeObserver(ukur);
    ro.observe(main); window.addEventListener('resize', ukur); window.addEventListener('scroll', minta, { passive: true });
    const hilang = (e: Event) => { e.preventDefault(); main.classList.remove('tk-mengalir'); hidup = false; };
    k.addEventListener('webglcontextlost', hilang);
    ukur();
    return () => {
      hidup = false; cancelAnimationFrame(bingkai); bingkai = 0; ro.disconnect();
      window.removeEventListener('resize', ukur); window.removeEventListener('scroll', minta); k.removeEventListener('webglcontextlost', hilang);
      main.classList.remove('tk-mengalir'); gl.lepas(); k.remove();
    };
  }, [fase]);
  return <div ref={tempat} className="tk-arus" aria-hidden="true" />;
}
