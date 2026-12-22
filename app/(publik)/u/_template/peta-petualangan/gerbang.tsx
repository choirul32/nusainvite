'use client';

import { useEffect, useRef, useState } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { suaraGulung, suaraKoin, suaraRetak } from './bunyi';
import { JALUR, SIMPUL } from './jalur';

/* Gerbang: segel lilin retak, gulungan terbuka, jejak merah tergambar sambil bidak berjalan
   sampai kastil, lalu tombol "Mulai Petualangan" aktif. */

const TAHAP = ['tutup', 'retak', 'buka', 'siap', 'selesai'] as const;
type Tahap = (typeof TAHAP)[number];

type Props = { tamu: string; pasangan: string; versi: string; inisial: string; onSegel: () => void; onMulai: () => void };

export default function Gerbang({ tamu, pasangan, versi, inisial, onSegel, onMulai }: Props) {
  const [tahap, setTahap] = useState<Tahap>('tutup');
  const jalur = useRef<SVGPathElement>(null);
  const bidak = useRef<SVGUseElement>(null);
  const tombol = useRef<HTMLButtonElement>(null);
  const bersih = useRef<(() => void)[]>([]);

  useEffect(() => {
    const daftar = bersih.current;
    return () => daftar.forEach((f) => f());
  }, []);
  useEffect(() => { if (tahap === 'siap') tombol.current?.focus({ preventScroll: true }); }, [tahap]);

  const nanti = (f: () => void, ms: number) => {
    const t = setTimeout(f, ms);
    bersih.current.push(() => clearTimeout(t));
  };

  const gambarJejak = (durasi: number) => {
    const el = jalur.current;
    const panjang = el?.getTotalLength() ?? 0;
    let mulai: number | null = null;
    let raf = 0;
    const langkah = (t: number) => {
      mulai ??= t;
      const p = Math.min(1, (t - mulai) / durasi);
      const e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      if (el) {
        el.style.strokeDashoffset = String(1 - e);
        const pt = el.getPointAtLength(panjang * e);
        bidak.current?.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      }
      if (p < 1) raf = requestAnimationFrame(langkah);
      else { suaraKoin(); setTahap('siap'); }
    };
    raf = requestAnimationFrame(langkah);
    bersih.current.push(() => cancelAnimationFrame(raf));
  };

  const buka = () => {
    if (tahap !== 'tutup') return;
    const k = kurangiGerak() ? 0.05 : 1;
    onSegel();
    setTahap('retak');
    suaraRetak(); getar(18);
    nanti(() => { setTahap('buka'); suaraGulung(); }, 260 * k);
    nanti(() => gambarJejak(2000 * k), 1300 * k);
  };

  const kelas = TAHAP.slice(1, TAHAP.indexOf(tahap) + 1).map((t) => ` pt-${t}`).join('');

  return (
    <div className={`pt-gerbang${kelas}`} role="dialog" aria-modal="true" aria-labelledby="pt-judul-quest" inert={tahap === 'selesai'}>
      <p className="pt-g-atas">Sebuah peta untuk</p>
      <p className="pt-g-tamu">{tamu}</p>
      <div className="pt-gulungan">
        <div className="pt-tongkat pt-t-atas" aria-hidden="true" />
        <div className="pt-kertas">
          <div className="pt-k-isi">
            <p className="pt-k-kicker">Main Quest{versi ? ` · ${versi}` : ''}</p>
            <h1 className="pt-k-judul" id="pt-judul-quest">Quest: Happily Ever After</h1>
            <p className="pt-k-sub">Petualangan cinta <b>{pasangan}</b></p>
            <svg className="pt-peta" viewBox="0 0 340 220" aria-hidden="true">
              <use href="#pt-peta-dekor" />
              <path className="pt-jalur" d={JALUR} />
              <path className="pt-jalur-isi" ref={jalur} d={JALUR} pathLength={1} style={{ strokeDasharray: 1, strokeDashoffset: 1 }} />
              {SIMPUL.map((s, i) => {
                const akhir = i === SIMPUL.length - 1;
                const u = akhir ? 20 : 16;
                return (
                  <g key={s.ikon}>
                    <circle cx={s.x} cy={s.y} r={akhir ? 15 : 12} fill={s.warna} stroke={akhir ? '#f7ca5b' : '#fbf4e4'} strokeWidth="2.5" />
                    <use href={`#pt-p-${s.ikon}`} x={s.x - u / 2} y={s.y - u / 2} width={u} height={u} stroke="#fff" fill="none" strokeWidth="1.8" />
                  </g>
                );
              })}
              <use href="#pt-bidak" ref={bidak} x="-8" y="-19" width="16" height="20" transform="translate(40 170)" />
            </svg>
          </div>
        </div>
        <div className="pt-tongkat pt-t-bawah" aria-hidden="true" />
        <div className="pt-pita" aria-hidden="true" />
        <button className="pt-segel" type="button" aria-label="Buka segel dan gulungan peta" onClick={buka} disabled={tahap !== 'tutup'}>
          {inisial}
          <span className="pt-belahan pt-kiri" aria-hidden="true" /><span className="pt-belahan pt-kanan" aria-hidden="true" />
        </button>
      </div>
      <button className="pt-btn-mulai" type="button" ref={tombol} disabled={tahap !== 'siap'} onClick={() => { setTahap('selesai'); onMulai(); }}>
        Mulai Petualangan ▸
      </button>
      <p className="pt-g-petunjuk">Ketuk segel untuk membuka peta · nyalakan suara</p>
    </div>
  );
}
