'use client';

import { useCallback, useRef, type CSSProperties, type ReactNode } from 'react';
import { pecahkan, type Titik } from '../retak-emas/retak';
import { useCetak, type Lukis } from './cetak';
import { acak, garisTepi, jejak, lukisBidang, muatIsi, sapuan, sudutSaja, type Isi } from './kuas';

/** Tepi atas bagian: beberapa ruas panjang yang naik turun tajam. */
function tepiAtas(l: number, benih: number, dalam: number): Titik[] {
  const r = acak(benih);
  const t: Titik[] = [[-6, dalam * r()]];
  for (let i = 0; t[t.length - 1][0] < l + 6; i++) t.push([t[t.length - 1][0] + 60 + r() * Math.min(190, l * 0.3), i % 2 ? dalam * (0.55 + r() * 0.45) : dalam * r() * 0.35]);
  return t;
}
const NAIK = 40;

type PropsLatar = { benih: number; /** Warna cat untuk bidang tengah, senada. */ warna: Isi[]; /** Kertas bermotif untuk bidang tepi. */ isi: Isi[]; luas?: number };
/** Latar satu bagian: bidang cat besar senada di tengah, kertas bermotif padat di tepi-tepinya. */
export function Latar({ benih, warna, isi, luas = 13500 }: PropsLatar) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = [...warna, '|', ...isi].join();
  const siapkan = useCallback(async (l: number, t: number): Promise<Lukis[]> => {
    const [w, m] = kunci.split(',|,').map((x) => x.split(',') as Isi[]);
    const peti = await muatIsi(m);
    const n = Math.max(8, Math.min(88, Math.round((l * t) / luas)));
    const { keping } = pecahkan({ w: l + 24, h: t + 24, n, benih, goyang: 0 });
    const tepi = tepiAtas(l, benih, NAIK - 6);
    const r = acak(benih + 50);
    const sisi = l < 700 ? 66 : (l - 560) / 2 + 30;
    let q = 0;
    const isiKe = keping.map((k, i): Isi => {
      const pinggir = k.x < sisi || k.x > l + 24 - sisi || k.y < 96 || k.y > t - 66;
      return pinggir && i % 5 !== 0 ? m[q++ % m.length] : w[i % w.length];
    });
    const tahap: Lukis[] = [(c) => {
      jejak(c, [...tepi, [l + 30, t + 30], [-30, t + 30]]);
      c.save(); c.shadowColor = 'rgba(16,8,20,.55)'; c.shadowBlur = 16; c.fillStyle = w[0]; c.fill(); c.restore();
      c.clip(); c.translate(-12, -12);
    }];
    for (let i = 0; i < keping.length; i += 4) tahap.push((c) => keping.slice(i, i + 4).forEach((k, j) => lukisBidang(c, k.p, { isi: isiKe[i + j], peti, i: i + j + benih, lapis: w[(i + j) % w.length] })));
    tahap.push((c) => {
      /* Bidang tembus pandang yang melintang: satu benda dilihat dari dua sisi. */
      for (let i = 0; i < 3 + l / 500; i++) {
        const [x, y] = [r() * l, r() * t];
        jejak(c, [[x - 120 - r() * 160, y - 60 - r() * 120], [x + 130 + r() * 160, y - 20 + r() * 60], [x + (r() - 0.5) * 180, y + 160 + r() * 200]]);
        c.globalAlpha = 0.13; c.fillStyle = i % 2 ? '#fff1d8' : '#160d22'; c.fill(); c.globalAlpha = 1;
      }
      keping.forEach((k) => garisTepi(c, sudutSaja(k.p), r, 3.4, '#17121c', 0.42));
    }, (c) => {
      c.translate(12, 12);
      tepi.slice(1).forEach((b, i) => sapuan(c, [tepi[i][0], tepi[i][1] + 1.5], [b[0], b[1] + 1.5], 5, '#17121c', r));
    });
    return tahap;
  }, [kunci, benih, luas]);
  useCetak(el, siapkan);
  return <div ref={el} className="tk-latar" style={{ '--dasar': warna[0] } as CSSProperties} aria-hidden="true" />;
}

type PropsKertas = { children?: ReactNode; benih: number; /** Kertas bermotif yang menyembul di baliknya. */ isi: Isi[]; kelas?: string; warna?: string; /** Jarak kertas dari tepi kotaknya. */ tepi?: number };
/** Kertas polos untuk tulisan, ditempel di atas beberapa potongan kertas bermotif. */
export function Kertas({ children, benih, isi, kelas = '', warna = '#f8efdd', tepi = 15 }: PropsKertas) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = isi.join();
  const siapkan = useCallback(async (l: number, t: number): Promise<Lukis[]> => {
    const m = kunci.split(',') as Isi[];
    const peti = await muatIsi(m);
    const r = acak(benih + 7);
    const g = (n: number) => (r() - 0.5) * n;
    const i = tepi;
    /* Empat sisi yang tidak pernah sejajar, dengan satu sudut terpotong. */
    const potong = 18 + r() * 16;
    const utama: Titik[] = [[i + g(6), i + g(8)], [l * (0.35 + r() * 0.3), i - 4 + g(6)], [l - i - potong, i + g(8)], [l - i + g(5), i + potong * 1.1], [l - i + g(7), t * 0.6], [l - i + g(6), t - i - 6 + g(8)], [l * (0.4 + r() * 0.2), t - i - 2 + g(7)], [i + potong * 0.9, t - i - 5 + g(6)], [i + g(5), t - i - potong * 1.2], [i + g(6), t * 0.4]];
    const besar = Math.min(150, l * 0.36);
    const pojok: [number, number][] = [[l - 3, 3], [3, t - 6], [3, 4], [l - 3, t - 6]];
    const balik = m.map((_, k): Titik[] => {
      const [x, y] = pojok[k % 4];
      const [sx, sy] = [x < l / 2 ? 1 : -1, y < t / 2 ? 1 : -1];
      return [[x, y + g(6)], [x + sx * besar * (0.9 + r() * 0.7), y + sy * (2 + r() * 10)], [x + sx * besar * 0.8, y + sy * besar * 0.7], [x + sx * (1 + r() * 8), y + sy * besar * (0.8 + r() * 0.6)]];
    });
    return [(c) => {
      balik.forEach((p, k) => {
        c.save(); c.shadowColor = 'rgba(16,8,20,.4)'; c.shadowBlur = 10; c.shadowOffsetY = 5; jejak(c, p); c.fillStyle = '#333'; c.fill(); c.restore();
        lukisBidang(c, p, { isi: m[k], peti, i: k + benih, lebar: 96 }); garisTepi(c, p, r, 3.4, '#17121c', 0.1);
      });
    }, (c) => {
      c.save(); c.shadowColor = 'rgba(16,8,20,.5)'; c.shadowBlur = 15; c.shadowOffsetY = 7; c.shadowOffsetX = 2; jejak(c, utama); c.fillStyle = warna; c.fill(); c.restore();
      const cat = peti.cat;
      if (cat) { c.save(); jejak(c, utama); c.clip(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = 0.8; for (let x = 0; x < l; x += 420) for (let y = 0; y < t; y += 420) c.drawImage(cat, x, y, 420, 420); c.restore(); }
      garisTepi(c, utama, r, 3.6, '#17121c', 0.12);
      /* Garis kedua yang meleset, seperti gambar yang dikoreksi. */
      c.save(); c.translate(4, -4); c.globalAlpha = 0.5; garisTepi(c, utama, r, 1.4, '#b4512f', 0.55); c.restore();
    }];
  }, [kunci, benih, warna, tepi]);
  useCetak(el, siapkan);
  return <div ref={el} className={`tk-kertas ${kelas}`}>{children}</div>;
}

type PropsPetak = { benih: number; isi: Isi[]; n?: number; kelas?: string; /** Lubang tempat foto di bawah kanvas, pecahan kotaknya. */ lubang?: Titik[] };
/** Lukisan abstrak kecil dari beberapa bidang; dengan `lubang` ia menjadi bingkai foto. */
export function Petak({ benih, isi, n = 9, kelas = '', lubang }: PropsPetak) {
  const el = useRef<HTMLDivElement>(null);
  const kunci = isi.join();
  const bolong = lubang ? JSON.stringify(lubang) : '';
  const siapkan = useCallback(async (l: number, t: number): Promise<Lukis[]> => {
    const m = kunci.split(',') as Isi[];
    const peti = await muatIsi(m);
    const r = acak(benih * 3 + 1);
    const g = () => (r() - 0.5) * 12;
    const awal: Titik[] = [[8 + g(), 8 + g()], [l * 0.55, 4 + r() * 10], [l - 8 + g() / 2, 9 + g()], [l - 5 - r() * 9, t * 0.5], [l - 9 + g() / 2, t - 14 + g()], [l * 0.42, t - 8 - r() * 9], [8 + g(), t - 13 + g()], [4 + r() * 8, t * 0.45]];
    const { keping } = pecahkan({ w: l, h: t, n, benih, awal, goyang: 0, pusat: lubang ? [0.5, 0.5] : [0.4 + r() * 0.2, 0.5] });
    const lb = bolong ? (JSON.parse(bolong) as Titik[]).map(([x, y]): Titik => [x * l, y * t]) : null;
    return [(c) => { c.save(); c.shadowColor = 'rgba(16,8,20,.5)'; c.shadowBlur = 14; c.shadowOffsetY = 8; jejak(c, awal); c.fillStyle = '#444'; c.fill(); c.restore(); }, (c) => {
      keping.forEach((k, i) => lukisBidang(c, k.p, { isi: m[i % m.length], peti, i: i + benih, lebar: 104 }));
    }, (c) => {
      keping.forEach((k) => garisTepi(c, sudutSaja(k.p), r, 3.4, '#17121c', 0.12));
      if (!lb) return;
      c.save(); c.globalCompositeOperation = 'destination-out'; jejak(c, lb); c.fill(); c.restore();
      c.save(); jejak(c, lb); c.clip(); c.shadowColor = 'rgba(16,8,20,.65)'; c.shadowBlur = 14; c.shadowOffsetX = 4; c.shadowOffsetY = 8; c.lineWidth = 8; jejak(c, lb); c.strokeStyle = '#17121c'; c.stroke(); c.restore();
      garisTepi(c, lb, r, 5, '#17121c', 0);
    }];
  }, [kunci, benih, n, bolong, lubang]);
  useCetak(el, siapkan);
  return <div ref={el} className={`tk-petak ${kelas}`} aria-hidden="true" />;
}
