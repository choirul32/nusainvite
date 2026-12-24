'use client';

import { useMemo, useRef, useState, type PointerEvent } from 'react';
import { getar } from '../popup-jawa/gerak';
import { denting, sambung, suara } from './bunyi';
import { Bintang } from './hiasan';
import type { Titik } from './huruf';
import { acak, segitiga } from './rasi';

const [L, T] = [360, 380];
type Garis = [number, number];
function langit(benih: number): Titik[] {
  const r = acak(benih + 40);
  const t: Titik[] = [];
  for (let i = 0; i < 900 && t.length < 21; i++) {
    const p: Titik = [26 + r() * (L - 52), 26 + r() * (T - 52)];
    if (t.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 58)) t.push(p);
  }
  return t;
}

/** Langit kosong untuk dirangkai tamu sendiri. Tiga garis yang bertemu menjadi satu bidang prisma. */
export default function Rangkai({ nama }: { nama: string }) {
  const svg = useRef<SVGSVGElement>(null);
  const tali = useRef<SVGLineElement>(null);
  const akhir = useRef<number | null>(null);
  const [benih, setBenih] = useState(1);
  const [garis, setGaris] = useState<Garis[]>([]);
  const titik = useMemo(() => langit(benih), [benih]);
  const bidang = useMemo(() => segitiga(garis), [garis]);
  /* Salinan terbaru, karena satu usapan bisa menambah beberapa garis sebelum React menggambar ulang. */
  const kini = useRef<Garis[]>([]);

  const pasang = (g: Garis[]) => { kini.current = g; setGaris(g); };
  const ada = (a: number, b: number) => kini.current.some(([x, y]) => x === a && y === b);
  const tambah = (a: number, b: number) => {
    const p: Garis = a < b ? [a, b] : [b, a];
    if (a === b || ada(...p)) return;
    const baru = [...kini.current, p];
    if (segitiga(baru).length > segitiga(kini.current).length) suara.mekar(); else sambung(baru.length % 9);
    getar(7);
    pasang(baru);
  };
  const di = (e: PointerEvent): Titik => { const r = svg.current?.getBoundingClientRect(); const s = r ? L / r.width : 1; return [(e.clientX - (r?.left ?? 0)) * s, (e.clientY - (r?.top ?? 0)) * s]; };
  const dekat = ([x, y]: Titik) => { let [k, j] = [-1, 30]; titik.forEach((p, i) => { const d = Math.hypot(p[0] - x, p[1] - y); if (d < j) { j = d; k = i; } }); return k; };
  /* Hanya sentuhan yang mulai di sebuah bintang yang ditangkap (CSS .rk-sasaran); sisanya menggulir halaman. */
  const tekan = (e: PointerEvent<SVGSVGElement>) => { const k = dekat(di(e)); if (k < 0) return; akhir.current = k; denting(k % 5); e.currentTarget.setPointerCapture(e.pointerId); };
  const geser = (e: PointerEvent) => {
    if (akhir.current === null) return;
    const p = di(e);
    const k = dekat(p);
    if (k >= 0 && k !== akhir.current) { tambah(akhir.current, k); akhir.current = k; }
    const a = titik[akhir.current];
    for (const [n, v] of Object.entries({ x1: a[0], y1: a[1], x2: p[0], y2: p[1], opacity: 1 })) tali.current?.setAttribute(n, String(v));
  };
  const lepas = () => { akhir.current = null; tali.current?.setAttribute('opacity', '0'); };
  /** Untuk papan ketik: sambungkan dua bintang terdekat yang belum bergaris, mengutamakan rasi yang sudah ada. */
  const satu = () => {
    const pakai = new Set(kini.current.flat());
    let p: Garis | null = null;
    let j = Infinity;
    for (let a = 0; a < titik.length; a++) for (let b = a + 1; b < titik.length; b++) {
      if (ada(a, b)) continue;
      const d = Math.hypot(titik[a][0] - titik[b][0], titik[a][1] - titik[b][1]) - (pakai.has(a) ? 45 : 0) - (pakai.has(b) ? 45 : 0);
      if (d < j) { j = d; p = [a, b]; }
    }
    if (p) tambah(p[0], p[1]);
  };
  return (
    <>
      <div className="rk-papan tm-tanpa-ketuk">
        <svg ref={svg} className="rk-rasi rk-bebas" viewBox={`0 0 ${L} ${T}`} role="img" aria-label={`Langit dengan ${titik.length} bintang, ${garis.length} garis tersambung`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
          {bidang.map((s, i) => <polygon key={s.join()} className={`rk-bidang rk-w${i % 5}`} points={s.map((k) => titik[k].join(' ')).join(' ')} />)}
          {garis.map(([a, b]) => <path key={`${a}-${b}`} className="rk-garis" pathLength={1} d={`M${titik[a].join(' ')}L${titik[b].join(' ')}`} />)}
          <line ref={tali} className="rk-tali" opacity="0" />
          {titik.map(([x, y], i) => <g key={i}><Bintang x={x} y={y} r={i % 3 ? 10 : 15} delapan={i % 3 === 0} kelas={garis.some((g) => g.includes(i)) ? 'rk-nyala' : ''} /><rect className="rk-sasaran" x={x - 27} y={y - 27} width={54} height={54} /></g>)}
        </svg>
      </div>
      <p className="rk-ket" role="status">{bidang.length ? `Rasi milik ${nama}: ${garis.length} garis, ${bidang.length} bidang cahaya.` : garis.length ? 'Pertemukan tiga garis. Bidangnya akan menyala.' : 'Tarik garis dari satu bintang ke bintang lain.'}</p>
      <div className="ad-baris rk-tengahkan">
        <button className="ad-tombol" type="button" onClick={satu}>Sambungkan satu</button>
        <button className="ad-tombol" type="button" onClick={() => { pasang([]); setBenih((b) => b + 1); suara.desir(1400); }}>Langit baru</button>
      </div>
    </>
  );
}
