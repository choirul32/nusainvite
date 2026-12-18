'use client';

import { useEffect, useRef, useState, type PointerEvent as PointerReact } from 'react';
import { Kepala, Ikon } from './umum';
import Lightbox, { type FotoGaleri } from './lightbox';
import { tunda, useMedia, usePantau } from './pakai-efek';
import { desis } from './bunyi';

/* Galeri: foto berserak di meja (bisa diseret), di HP jadi karosel geser; ketuk membuka lightbox.
   Film pre-wedding (bila ada tautan video) tampil sebagai layar proyektor yang membuka tautan keluar. */

export type DataGaleri = {
  foto: FotoGaleri[];
  film: { url: string; poster: string | null } | null;
};

const TATA = [
  { x: '1%', y: '0px', r: '-7deg' }, { x: '51%', y: '34px', r: '6deg' }, { x: '5%', y: '215px', r: '4deg' },
  { x: '48%', y: '240px', r: '-5deg' }, { x: '2%', y: '420px', r: '-3deg' }, { x: '50%', y: '408px', r: '8deg' },
];
const TINGGI = [300, 500, 690];

type Awal = { x: number; y: number; bx: number; by: number; minX: number; maxX: number; minY: number; maxY: number };

export default function Galeri({ d }: { d: DataGaleri }) {
  const meja = useRef<HTMLDivElement>(null);
  const kartu = useRef<(HTMLButtonElement | null)[]>([]);
  const z = useRef(10);
  const geserRef = useRef<{ awal: Awal | null; geser: boolean; terseret: number | null }>({ awal: null, geser: false, terseret: null });
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const karosel = useMedia('(max-width: 599px)');
  const [dibagi, setDibagi] = useState(0);
  const [tengah, setTengah] = useState<boolean[]>([]);
  const [buka, setBuka] = useState<{ i: number; dari: DOMRect | null } | null>(null);
  const n = d.foto.length;

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  usePantau(meja, () => {
    d.foto.forEach((_, i) => timer.current.push(tunda(i * 150, () => {
      setDibagi((x) => Math.max(x, i + 1));
      if (!karosel) desis(0.12, 2600, 0.8, 0.1);
    })));
  }, { ambang: 0.12 });

  /* Karosel: foto yang berada di tengah dibesarkan dan titiknya menyala. */
  useEffect(() => {
    const root = meja.current;
    if (!karosel || !root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => {
      setTengah((lama) => {
        const baru = lama.slice();
        for (const e of es) baru[kartu.current.indexOf(e.target as HTMLButtonElement)] = e.isIntersecting;
        return baru;
      });
    }, { root, threshold: 0.7 });
    kartu.current.forEach((k) => k && io.observe(k));
    return () => io.disconnect();
  }, [karosel, n]);

  const turun = (e: PointerReact<HTMLButtonElement>, i: number) => {
    const f = kartu.current[i], m = meja.current;
    if (karosel || e.button > 0 || !f || !m) return;
    geserRef.current.awal = {
      x: e.clientX, y: e.clientY,
      bx: parseFloat(f.style.getPropertyValue('--dx')) || 0, by: parseFloat(f.style.getPropertyValue('--dy')) || 0,
      minX: -f.offsetLeft - 30, maxX: m.clientWidth - f.offsetLeft - f.offsetWidth + 30,
      minY: -f.offsetTop - 30, maxY: m.clientHeight - f.offsetTop - f.offsetHeight + 30,
    };
    geserRef.current.geser = false;
    f.setPointerCapture(e.pointerId);
  };
  const gerak = (e: PointerReact<HTMLButtonElement>, i: number) => {
    const g = geserRef.current, a = g.awal, f = kartu.current[i];
    if (!a || !f) return;
    const dx = e.clientX - a.x, dy = e.clientY - a.y;
    if (!g.geser && Math.abs(dx) + Math.abs(dy) > 6) {
      g.geser = true;
      f.classList.add('sc-angkat');
      f.style.zIndex = String(++z.current);
      desis(0.1, 2400, 0.8, 0.06);
    }
    if (g.geser) {
      f.style.setProperty('--dx', `${Math.max(a.minX, Math.min(a.maxX, a.bx + dx))}px`);
      f.style.setProperty('--dy', `${Math.max(a.minY, Math.min(a.maxY, a.by + dy))}px`);
    }
  };
  const lepas = (i: number) => {
    const g = geserRef.current;
    if (!g.awal) return;
    g.awal = null;
    if (g.geser) {
      kartu.current[i]?.classList.remove('sc-angkat');
      g.terseret = i;
      desis(0.08, 1600, 0.8, 0.08);
    }
  };
  const ketuk = (i: number) => {
    const g = geserRef.current;
    if (g.terseret === i) { g.terseret = null; return; }
    desis(0.2, 2400, 0.7, 0.1);
    setBuka({ i, dari: kartu.current[i]?.getBoundingClientRect() ?? null });
  };

  const baris = Math.min(3, Math.max(1, Math.ceil(n / 2)));
  return (
    <section className="sc-kertas sc-tanpa sc-m-jatuh" style={{ ['--r' as string]: '0deg' }}>
      <div className="sc-isi sc-terang">
        <Kepala label="Potret & Film" judul="Galeri Kenangan" />
        {n > 0 ? (
          <>
            <div className="sc-meja-foto" ref={meja} style={{ ['--tinggi' as string]: `${TINGGI[baris - 1]}px` }}>
              {d.foto.map((f, i) => {
                const t = TATA[i % TATA.length];
                const sendiri = n % 2 === 1 && i === n - 1;
                return (
                  <button
                    key={i} ref={(el) => { kartu.current[i] = el; }}
                    className={`sc-foto${tengah[i] ? ' sc-tengah' : ''}`} type="button"
                    data-dibagi={i < dibagi ? '' : undefined}
                    style={{ ['--x' as string]: sendiri ? '26%' : t.x, ['--y' as string]: t.y, ['--fr' as string]: t.r }}
                    onPointerDown={(e) => turun(e, i)} onPointerMove={(e) => gerak(e, i)}
                    onPointerUp={() => lepas(i)} onPointerCancel={() => lepas(i)} onClick={() => ketuk(i)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={f.src} alt={f.alt} loading="lazy" decoding="async" />
                    {f.ket ? <span>{f.ket}</span> : null}
                  </button>
                );
              })}
            </div>
            <div className="sc-titik-geser" aria-hidden="true">{d.foto.map((_, i) => <i key={i} className={tengah[i] ? 'sc-on' : undefined} />)}</div>
            <p className="sc-petunjuk-meja">
              {karosel ? 'Geser untuk melihat foto lain, ketuk untuk memperbesar' : 'Seret foto untuk merapikan meja, ketuk untuk memperbesar'}
            </p>
          </>
        ) : null}
        {d.film ? (
          <div className="sc-film sc-muncul">
            <div className="sc-film-layar">
              {d.film.poster ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={d.film.poster} alt="Sampul film pre-wedding" loading="lazy" decoding="async" />
              ) : <div className="sc-film-kosong" aria-hidden="true" />}
              <a className="sc-btn sc-btn-utama" href={d.film.url} target="_blank" rel="noopener noreferrer"><Ikon id="putar" />Putar Film</a>
            </div>
            <div className="sc-film-ket"><span>Kisah Dalam Bingkai</span></div>
          </div>
        ) : null}
      </div>
      {buka ? (
        <Lightbox
          foto={d.foto} indeks={buka.i} dari={buka.dari}
          onGanti={(i) => setBuka({ i, dari: null })} onTutup={() => setBuka(null)}
        />
      ) : null}
    </section>
  );
}
