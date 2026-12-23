'use client';

import { useEffect, useRef, useState } from 'react';
import { layarLebar, useCoba } from './coba';
import Hp from './hp';
import { alamatDemo, PULAU } from './isi';
import { tautanPesan } from './pesan';
import { dermaga, lebarPulau, letakPulau, halus, perjalanan, type Ukuran } from './rute';

/* Peta kepulauan: panggung menempel di layar, scroll menggerakkan kamera dan kapal dari pulau ke
   pulau. Hanya transform yang diubah per bingkai; React dirender ulang saat pulau aktif berganti.
   Pada prefers-reduced-motion kamera langsung berada di pulau aktif tanpa perjalanan. */

const N = PULAU.length;
const UBIN = 320;
const kurangiGerak = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Peta() {
  const { nama, bukaLayar, bot } = useCoba();
  const bagian = useRef<HTMLElement>(null);
  const panggung = useRef<HTMLDivElement>(null);
  const dunia = useRef<HTMLDivElement>(null);
  const kapal = useRef<HTMLImageElement>(null);
  const rute = useRef<SVGPathElement>(null);
  const ombak = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLElement>(null);
  const [aktif, setAktif] = useState(0);
  const [alamat, setAlamat] = useState<string | null>(null);

  useEffect(() => {
    const el = bagian.current;
    const pg = panggung.current;
    if (!el || !pg) return;
    let u: Ukuran = { W: 1, H: 1, lebar: false };
    let antre = 0;
    let sebelum = 0;

    const lukis = () => {
      antre = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < -u.H || r.top > u.H * 2) return;
      let p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - u.H))) * (N - 1);
      if (kurangiGerak()) p = Math.round(p);
      const j = perjalanan(p, u, N);
      const fx = u.W * (u.lebar ? 0.34 : 0.5);
      const fy = u.H * (u.lebar ? 0.43 : 0.36);
      if (dunia.current) dunia.current.style.transform = `translate3d(${(fx - j.kamera[0]).toFixed(1)}px,${(fy - j.kamera[1]).toFixed(1)}px,0)`;
      if (ombak.current) ombak.current.style.transform = `translate3d(${(-j.kamera[0] % UBIN).toFixed(1)}px,${(-j.kamera[1] % UBIN).toFixed(1)}px,0)`;
      if (kapal.current) kapal.current.style.transform = `translate3d(${j.kapal[0].toFixed(1)}px,${j.kapal[1].toFixed(1)}px,0) translate(-50%,-70%) scaleX(${j.arah})`;
      /* Teks memudar selama berlayar supaya pulau yang lewat di baliknya tidak mengganggu. */
      pg.style.setProperty('--teks', (1 - halus(Math.abs(p - j.aktif), 0.14, 0.32)).toFixed(2));
      if (j.aktif !== sebelum) { sebelum = j.aktif; setAktif(j.aktif); setAlamat(null); }
    };
    const minta = () => { antre ||= requestAnimationFrame(lukis); };
    const ukur = () => {
      u = { W: pg.clientWidth, H: pg.clientHeight, lebar: window.matchMedia('(min-width: 900px)').matches };
      pg.style.setProperty('--pulau', `${lebarPulau(u)}px`);
      dunia.current?.querySelectorAll<HTMLElement>('.jn-pulau').forEach((d, i) => {
        const [x, y] = letakPulau(i, u);
        d.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
      });
      const titik = PULAU.map((_, i) => dermaga(i, u, N).map((v) => v.toFixed(0)).join(' '));
      rute.current?.setAttribute('d', `M${titik.join('L')}`);
      lukis();
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(pg);
    window.addEventListener('scroll', minta, { passive: true });
    return () => { ro.disconnect(); cancelAnimationFrame(antre); window.removeEventListener('scroll', minta); };
  }, []);

  /* Tombol pulau aktif selalu terlihat di deret yang bisa digeser (HP). */
  useEffect(() => {
    const d = menu.current;
    const b = d?.children[aktif] as HTMLElement | undefined;
    if (d && b) d.scrollTo({ left: b.offsetLeft - (d.clientWidth - b.offsetWidth) / 2, behavior: kurangiGerak() ? 'instant' : 'smooth' });
  }, [aktif]);

  const menuju = (i: number) => {
    const el = bagian.current;
    const pg = panggung.current;
    if (!el || !pg) return;
    const atas = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: atas + ((el.offsetHeight - pg.clientHeight) * i) / (N - 1), behavior: kurangiGerak() ? 'instant' : 'smooth' });
  };
  const kini = PULAU[aktif];
  const coba = () => { if (layarLebar()) setAlamat(alamatDemo(kini.kode, nama)); else bukaLayar(kini.kode, kini.nama); };

  return (
    <section className="jn-peta" id="peta" ref={bagian} aria-labelledby="jn-j-peta">
      <div className="jn-peta-layar" ref={panggung}>
        <div className="jn-ombak" ref={ombak} aria-hidden="true" />
        {/* Pulau hanya jalan pintas untuk penunjuk; keyboard dan pembaca layar memakai menu pulau. */}
        <div className="jn-dunia" ref={dunia} aria-hidden="true">
          <svg className="jn-rute"><path ref={rute} /></svg>
          {PULAU.map((p, i) => (
            <button key={p.kode} className={`jn-pulau${i === aktif ? ' jn-aktif' : ''}`} type="button" tabIndex={-1} onClick={() => (i === aktif ? coba() : menuju(i))}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/landing/pulau-${p.kode}.webp`} alt="" width={640} height={p.tinggi} loading={i < 2 ? 'eager' : 'lazy'} />
            </button>
          ))}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jn-kapal" ref={kapal} src="/landing/kapal.webp" alt="" width={420} height={376} />
        </div>
        <div className="jn-peta-atas">
          <div className="jn-wadah">
            <h2 id="jn-j-peta">Enam pulau, enam cara bermain</h2>
            <nav className="jn-pilih-pulau" ref={menu} aria-label="Pilih pulau">
              {PULAU.map((p, i) => (
                <button key={p.kode} type="button" aria-current={i === aktif ? 'true' : undefined} onClick={() => menuju(i)}>{p.nama}</button>
              ))}
            </nav>
          </div>
        </div>
        <div className="jn-peta-isi">
          <div className="jn-wadah">
            <div className="jn-teks-pulau"><div className="jn-kisah-pulau" key={kini.kode}>
              <h3>{kini.nama}</h3>
              <p>{kini.cara}</p>
              <div className="jn-aksi">
                {alamat ? (
                  <>
                    <button className="jn-tombol jn-garis" type="button" onClick={() => setAlamat(null)}>Tutup undangan</button>
                    <a className="jn-tombol" href={tautanPesan(bot, kini.kode)} target="_blank" rel="noopener noreferrer">Pesan desain ini</a>
                  </>
                ) : <button className="jn-tombol" type="button" onClick={coba}>Coba undangan ini</button>}
              </div>
            </div></div>
            <Hp key={`hp-${kini.kode}`} kode={kini.kode} judul={kini.nama} alamat={alamat} />
          </div>
        </div>
      </div>
    </section>
  );
}
