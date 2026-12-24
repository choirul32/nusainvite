'use client';

import { useCallback, useRef, type ReactNode } from 'react';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisEmas, lukisKeping, lukisTebal, lukisUtuh, muatMotif, type Isi } from './glasir';
import { acak, pecahkan, type Belahan, type Titik } from './retak';

/** Garis patah mendatar untuk tepi atas bagian; `dalam` = tinggi gerigi terbesar. */
export function garisPatah(l: number, benih: number, dalam: number): Titik[] {
  const r = acak(benih);
  const t: Titik[] = [[-20, dalam * r()]];
  while (t[t.length - 1][0] < l + 20) t.push([t[t.length - 1][0] + 34 + r() * 92, (t.length % 2 ? 0.1 : 0.55) * dalam + r() * dalam * 0.42]);
  /* Tiap ruas diurai lalu digoyang halus supaya tidak tampak seperti gunting zigzag. */
  return t.flatMap((a, i) => { const b = t[i + 1]; if (!b) return [a]; const n = Math.max(2, Math.round((b[0] - a[0]) / 9)); return Array.from({ length: n }, (_, k): Titik => { const x = a[0] + ((b[0] - a[0]) * k) / n; return [x, a[1] + ((b[1] - a[1]) * k) / n + Math.sin(x * 0.31 + benih) * 1.1 + Math.sin(x * 0.13) * 1.6]; }); });
}
const NAIK = 34;

type PropsPanel = { benih: number; motif: Isi[]; /** Luas rata-rata sekeping, px persegi. */ luas?: number; pucat?: number; lebar?: number; /** Tepi atasnya pecah dan menutupi bagian sebelumnya. */ patah?: boolean; kelas?: string };
/** Bidang porselen retak yang memenuhi induknya; dipakai sebagai latar bagian. */
export function Panel({ benih, motif, luas = 19000, pucat = 0, lebar = 300, patah = true, kelas = '' }: PropsPanel) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = motif.join();
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const isi = kunci.split(',') as Isi[];
    const m = await muatMotif(isi);
    const [w, h] = [l + 28, t + 28];
    const p = pecahkan({ w, h, n: Math.max(5, Math.round((w * h) / Math.max(luas, (l * t) / 46))), benih });
    const tepi = patah ? garisPatah(l, benih + 3, NAIK - 8).map(([x, y]): Titik => [x + 14, y + 14]) : null;
    const u = 5.6;
    return {
      jalur: p.jalur, total: p.total, emas: { lebar: u, w, h },
      dasar: [(c) => {
        c.translate(-14, -14);
        if (tepi) { jejak(c, [...tepi, [w + 40, h + 40], [-40, h + 40]]); c.save(); c.shadowColor = 'rgba(12,18,44,.5)'; c.shadowBlur = 14; c.fillStyle = '#d8cebd'; c.fill(); c.restore(); c.clip(); }
      }, ...Array.from({ length: Math.ceil(p.keping.length / 5) }, (_, j) => (c: CanvasRenderingContext2D) => lukisUtuh(c, p, m, { isi: (_, i) => isi[i % isi.length], pucat: () => pucat, lebar }, j * 5, j * 5 + 5)), (c) => lukisCelah(c, p.jalur)],
      atas: (c) => { if (tepi) lukisEmas(c, [{ t: tepi, mulai: 0, panjang: 1 }], Infinity, { lebar: 7.5, w, h }); },
    };
  }, [kunci, benih, luas, pucat, lebar, patah]);
  useCetak(el, siapkan);
  return <div ref={el} className={`re-panel${patah ? ' re-naik' : ''} ${kelas}`} aria-hidden="true" />;
}

/** Tepi atas bagian polos: glasir susu yang patah dengan bibir emas. */
export function Tepi({ benih, warna = '#f1f4f8' }: { benih: number; warna?: string }) {
  const el = useRef<HTMLDivElement>(null);
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const tepi = garisPatah(l, benih, NAIK - 8).map(([x, y]): Titik => [x, y + 4]);
    return {
      jalur: [{ t: tepi, mulai: 0, panjang: l }], total: l, emas: { lebar: 7.5, w: l, h: t },
      dasar: (c: CanvasRenderingContext2D) => { c.shadowColor = 'rgba(12,18,44,.45)'; c.shadowBlur = 14; jejak(c, [...tepi, [l + 40, t + 30], [-40, t + 30]]); c.fillStyle = warna; c.fill(); },
    };
  }, [benih, warna]);
  useCetak(el, siapkan);
  return <div ref={el} className="re-tepi" aria-hidden="true" />;
}

/** Kotak yang keempat sisinya punya satu patahan dangkal. */
export function kotakPatah(l: number, t: number, i: number, bawah: number, r: () => number, dalam = 7): Titik[] {
  const [a, b, c, d] = [i, i, l - i, t - i - bawah];
  const sisi = (x0: number, y0: number, x1: number, y1: number): Titik[] => { const f = 0.3 + r() * 0.4; const u = 2 + r() * dalam; const tegak = x0 === x1; return [[x0, y0], [x0 + (x1 - x0) * f + (tegak ? (x0 < l / 2 ? -u : u) : 0), y0 + (y1 - y0) * f + (tegak ? 0 : y0 < t / 2 ? -u : u)]]; };
  return [...sisi(a, b, c, b), ...sisi(c, b, c, d), ...sisi(c, d, a, d), ...sisi(a, d, a, b)];
}

type Sudut = 'ka' | 'ki' | 'kab' | 'kib';
type PropsLempeng = { children: ReactNode; benih: number; /** Pojok yang pecah dan disambung lagi, beserta motifnya. */ pojok?: [Sudut, Isi][]; besar?: number; kelas?: string };
/** Papan porselen susu untuk tulisan. Pojoknya pernah lepas dan disambung keping bermotif lain dengan emas. */
export function Lempeng({ children, benih, pojok = [['ka', 'sulur'], ['kib', 'koral']], besar = 74, kelas = '' }: PropsLempeng) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = pojok.map((x) => x.join(':')).join();
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const isi = kunci.split(',').filter(Boolean).map((x) => x.split(':') as [Sudut, Isi]);
    const m = await muatMotif([...isi.map((x) => x[1]), 'awan']);
    const r = acak(benih);
    const i = 9;
    const [a, b, c1, d] = [i, i, l - i, t - i - 13];
    const awal = kotakPatah(l, t, i, 13, r);
    const q = Math.min(besar, l * 0.3);
    const belahan: Belahan[] = isi.map(([s]) => {
      const [kanan, bawah] = [s.startsWith('ka'), s.endsWith('b')];
      const [u, v] = [q * (1.1 + r() * 0.5), q * (0.75 + r() * 0.4)];
      const [x, y] = [kanan ? c1 : a, bawah ? d : b];
      const [x1, y1, x2, y2] = [x + (kanan ? -u : u), y, x, y + (bawah ? -v : v)];
      return { di: [x + (kanan ? -4 : 4), y + (bawah ? -4 : 4)], x: (x1 + x2) / 2, y: (y1 + y2) / 2, s: Math.atan2(y2 - y1, x2 - x1) };
    });
    const p = pecahkan({ w: l, h: t, n: 0, benih, awal, belahan, goyang: 0.55 });
    const utama = p.keping.reduce((x, k, j) => (k.luas > p.keping[x].luas ? j : x), 0);
    const titik = isi.map(([s]): Titik => [s.startsWith('ka') ? c1 - 12 : a + 12, s.endsWith('b') ? d - 10 : b + 10]);
    const milik = (x: number, y: number) => titik.reduce((n, u, j) => (Math.hypot(u[0] - x, u[1] - y) < Math.hypot(titik[n][0] - x, titik[n][1] - y) ? j : n), 0);
    const luar = pecahkan({ w: l, h: t, n: 0, benih, awal, goyang: 0.55 }).keping[0];
    return {
      jalur: p.jalur, total: p.total, emas: { lebar: 6, w: l, h: t },
      dasar: (c) => {
        c.save(); c.shadowColor = 'rgba(12,20,50,.5)'; c.shadowBlur = 18; c.shadowOffsetY = 14; jejak(c, luar.p); c.fillStyle = '#8f8676'; c.fill(); c.restore();
        lukisTebal(c, luar, 6);
        p.keping.forEach((k, j) => lukisKeping(c, k, { isi: j === utama ? 'susu' : isi[milik(k.x, k.y)][1], motif: m, i: j + benih, lebar: 210 }));
        lukisCelah(c, p.jalur);
      },
    };
  }, [kunci, benih, besar]);
  useCetak(el, siapkan, { lama: 900 });
  return <div ref={el} className={`re-lempeng ${kelas}`}>{children}</div>;
}
