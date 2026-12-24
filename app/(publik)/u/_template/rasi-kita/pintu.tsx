'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { pecah, sambung, suara, temu } from './bunyi';
import { DuaSosok, KUNCI, letak } from './dua';
import { Faset } from './faset';

/* Pembuka: jari menyapu bintang, tiap bintang yang disentuh menyala dan garisnya tersambung (urutan bebas).
   Sepuluh dari dua belas sudah cukup. Dua sosok lalu melangkah mendekat, bertemu, dan langitnya pecah. */
const CUKUP = KUNCI.length - 2;
/** Jangkauan magnet bintang, px. */
const JARAK = 44;
/** Sebelum bertemu, tiap sosok berdiri sejauh ini dari tengah (satuan SVG, sama dengan pintu.css). */
const mundur = (k: string) => (k[0] === 'w' ? -24 : 24);

export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, singkat, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tali = useRef<SVGLineElement>(null);
  const faset = useRef<Faset | null>(null);
  const m = useRef({ jari: false, akhir: '', usai: false, lagu: false, nyala: new Set<string>(), jam: [] as ReturnType<typeof setTimeout>[] });
  const [nyala, setNyala] = useState<ReadonlySet<string>>(() => new Set());

  useEffect(() => {
    if (!kanvas.current) return;
    const f = new Faset(kanvas.current);
    const q = m.current;
    faset.current = f;
    return () => { f.lepas(); q.jam.forEach(clearTimeout); };
  }, []);

  /** Letak bintang di layar, dihitung dari kotak SVG. */
  const diLayar = useCallback((k: string) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return { x: -999, y: -999 };
    const [x, y] = letak(k);
    const s = r.width / 460;
    return { x: r.left + (x + 30 + mundur(k)) * s, y: r.top + y * s };
  }, []);
  const terangi = useCallback((x: number, y: number, k = 1) => { const a = kotak.current?.getBoundingClientRect(); faset.current?.sorot(x - (a?.left ?? 0), y - (a?.top ?? 0), k); }, []);

  useEffect(() => {
    if (fase !== 'main') return;
    const q = m.current;
    const [t1, t2] = singkat ? [80, 480] : [950, 1900];
    q.jam.push(
      setTimeout(temu, t1),
      setTimeout(() => {
        const r = svg.current?.getBoundingClientRect();
        const a = kanvas.current?.getBoundingClientRect();
        if (r && a) faset.current?.pecah(r.left - a.left + r.width / 2, r.top - a.top + (178 / 470) * r.height);
        pecah(); getar([14, 40, 22]);
      }, t2),
    );
  }, [fase, singkat]);

  const selesai = useCallback(() => {
    const q = m.current;
    if (q.usai) return;
    q.usai = true; q.jari = false;
    KUNCI.forEach((k) => q.nyala.add(k));
    setNyala(new Set(q.nyala));
    tali.current?.setAttribute('opacity', '0');
    faset.current?.sorot(0, 0, 0);
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  const nyalakan = useCallback((k: string) => {
    const q = m.current;
    q.akhir = k;
    if (q.nyala.has(k)) return;
    q.nyala.add(k);
    setNyala(new Set(q.nyala));
    sambung(q.nyala.size - 1); getar(8);
    if (q.nyala.size >= CUKUP) selesai();
  }, [selesai]);

  const sentuh = (x: number, y: number) => {
    const q = m.current;
    let [dekat, j] = ['', JARAK];
    for (const k of KUNCI) { const p = diLayar(k); const s = Math.hypot(p.x - x, p.y - y); if (s < j) { j = s; dekat = k; } }
    if (dekat && dekat !== q.akhir) nyalakan(dekat);
    if (q.usai) return;
    terangi(x, y);
    const r = svg.current?.getBoundingClientRect();
    if (!r || !q.akhir) return;
    /* Benang dari bintang terakhir ke ujung jari. */
    const [ax, ay] = letak(q.akhir);
    const s = 460 / r.width;
    for (const [n, v] of Object.entries({ x1: ax + mundur(q.akhir), y1: ay, x2: (x - r.left) * s - 30, y2: (y - r.top) * s, opacity: 1 })) tali.current?.setAttribute(n, String(v));
  };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || (e.target as Element).closest('button')) return;
    m.current.jari = true; m.current.akhir = '';
    e.currentTarget.setPointerCapture(e.pointerId);
    sentuh(e.clientX, e.clientY);
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    if (m.current.jari && !m.current.usai) sentuh(e.clientX, e.clientY);
    else if (e.pointerType === 'mouse' && fase === 'diam' && !m.current.usai) terangi(e.clientX, e.clientY, 0.7);
  };
  const lepas = () => {
    const q = m.current;
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    if (q.usai && !q.lagu) setTimeout(() => { q.lagu = suara.laguBuka(); }, 0);
    if (!q.jari) return;
    q.jari = false;
    tali.current?.setAttribute('opacity', '0');
    faset.current?.sorot(0, 0, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    const q = m.current;
    KUNCI.filter((k) => !q.nyala.has(k)).forEach((k, i) => q.jam.push(setTimeout(() => { if (q.usai) return; const p = diLayar(k); terangi(p.x, p.y); nyalakan(k); }, i * 110)));
  };

  return (
    <div ref={kotak} className="tm-pintu rk-pintu" onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <canvas ref={kanvas} className="rk-kanvas" aria-hidden="true" />
      <i className="rk-tepi" aria-hidden="true" />
      <svg ref={svg} className="rk-langit" viewBox="-30 0 460 470" aria-hidden="true">
        <line ref={tali} className="rk-tali" opacity="0" />
        <DuaSosok nyala={nyala} tunjuk={fase === 'diam' ? KUNCI.find((k) => !nyala.has(k)) : undefined} />
      </svg>
      <div className="rk-sapa">
        <div className="tm-sapa">
          <p>Kepada Yth.</p>
          <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
          <p>Usap bintang-bintang di atas. Garisnya akan membentuk kami berdua.</p>
          <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Sambungkan bintangnya</button>
        </div>
      </div>
    </div>
  );
}
