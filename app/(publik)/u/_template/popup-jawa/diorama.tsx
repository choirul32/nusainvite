'use client';

import { forwardRef, useEffect, useRef } from 'react';
import type { DataJudul } from './tipe';
import { gaya } from './umum';
import { kurangiGerak } from './gerak';

/* Diorama utama: lima lapis ilustrasi naik bergantian (--i) seperti buku pop-up, kamboja melayang,
   judul pasangan, dan parallax ringan saat gulir. Lebar diorama ditulis ke --dw sebagai cadangan
   satuan cqw untuk WebView lama. Parallax dan kamboja melayang mati bila gerak dikurangi. */

const DASAR = '/popup-jawa';
const PARALLAX: [string, number][] = [['.pj-l1', 0.1], ['.pj-l2', 0.32], ['.pj-l3', 0.24], ['.pj-l4', 0.16], ['.pj-l5', 0.04]];

type Props = { d: DataJudul; buka: boolean; tujuan: string; onGulir: () => void };

const Diorama = forwardRef<HTMLAnchorElement, Props>(function Diorama({ d, buka, tujuan, onGulir }, refGulir) {
  const diorama = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = diorama.current;
    if (!el) return;
    const aturLebar = () => el.style.setProperty('--dw', `${el.clientWidth}px`);
    aturLebar();
    window.addEventListener('resize', aturLebar);
    return () => window.removeEventListener('resize', aturLebar);
  }, []);

  useEffect(() => {
    const el = diorama.current;
    if (!el || kurangiGerak()) return;
    const lapis = PARALLAX.map(([s, k]) => [el.querySelector<HTMLElement>(s), k] as const);
    let antre = false;
    const saatGulir = () => {
      if (antre) return;
      antre = true;
      requestAnimationFrame(() => {
        antre = false;
        const y = Math.min(window.scrollY, window.innerHeight);
        for (const [e, k] of lapis) e?.style.setProperty('--py', `${(y * k).toFixed(1)}px`);
      });
    };
    window.addEventListener('scroll', saatGulir, { passive: true });
    return () => window.removeEventListener('scroll', saatGulir);
  }, []);

  return (
    <header className={`pj-panggung${buka ? ' pj-buka-diorama' : ''}`}>
      <div className="pj-diorama" ref={diorama}>
        {/* eslint-disable @next/next/no-img-element */}
        <div className="pj-lapis pj-l1" style={gaya({ '--i': 0 })}><img src={`${DASAR}/l1-langit.webp`} alt="" width={900} height={1601} fetchPriority="high" /></div>
        <img className="pj-melayang" src={`${DASAR}/kamboja.webp`} alt="" style={gaya({ left: '18%', '--dur': '15s', '--tunda': '2.5s', '--x': '40px' })} />
        <img className="pj-melayang" src={`${DASAR}/kamboja.webp`} alt="" style={gaya({ left: '64%', '--dur': '19s', '--tunda': '6s', '--x': '-50px', width: '18px' })} />
        <div className="pj-lapis pj-l2" style={gaya({ '--i': 1 })}><img src={`${DASAR}/l2-sawah.webp`} alt="" width={760} height={998} /></div>
        <div className="pj-lapis pj-l3" style={gaya({ '--i': 2 })}><img src={`${DASAR}/l3-pendopo.webp`} alt="" width={900} height={812} /></div>
        <img className="pj-melayang" src={`${DASAR}/kamboja.webp`} alt="" style={gaya({ left: '80%', '--dur': '13s', '--tunda': '9s', '--x': '-30px', width: '26px', zIndex: 7 })} />
        <div className="pj-lapis pj-l4" style={gaya({ '--i': 3 })}>
          <img src={`${DASAR}/l4-tokoh.webp`} alt="Ilustrasi sepasang pengantin Jawa bergandengan tangan di depan pendopo" width={700} height={1067} />
        </div>
        <div className="pj-lapis pj-l5" style={gaya({ '--i': 4 })}><img src={`${DASAR}/l5-bunga.webp`} alt="" width={760} height={1356} /></div>
        {/* eslint-enable @next/next/no-img-element */}
        <div className="pj-judul">
          <small>{d.tagline}</small>
          <h1>{d.nama1} <span className="pj-miring">&amp;</span> {d.nama2}</h1>
          {d.tanggal ? <p>{d.tanggal}</p> : null}
        </div>
      </div>
      <a className="pj-gulir" href={`#${tujuan}`} ref={refGulir} onClick={(e) => { e.preventDefault(); onGulir(); }}>
        Gulir untuk membuka halaman <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      </a>
    </header>
  );
});

export default Diorama;
