'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { catMinyak, muatGambar } from './cat-minyak';

/* Satu karya: bingkai ukir, lampu gambar di atasnya, dan isi lukisan. Lampu menyala saat karya masuk layar. */

export function Karya({ kelas = '', lampu = true, children }: { kelas?: string; lampu?: boolean; children: ReactNode }) {
  const akar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    const pantau = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      pantau.disconnect();
      el.classList.add('gs-nyala');
    }, { threshold: 0.35 });
    pantau.observe(el);
    return () => pantau.disconnect();
  }, []);
  return (
    <div className={`gs-karya ${kelas}`} ref={akar}>
      {lampu ? <i className="gs-lampu" aria-hidden="true" /> : null}
      <div className="gs-bingkai"><div className="gs-isi">{children}</div></div>
    </div>
  );
}

/** Foto sebagai lukisan cat minyak. Tanpa foto: lukisan bunga dengan inisial. Bila kanvas gagal, foto asli tetap tampil. */
export function Lukisan({ src, alt, inisial }: { src: string | null; alt: string; inisial: string }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const k = kanvas.current;
    if (!k || !src) return;
    let batal = false;
    /* Selalu 2x: pada resolusi lebih kecil, sapuan kuas merusak wajah. */
    const l = Math.min(640, k.clientWidth * 2);
    const t = Math.round((l * k.clientHeight) / (k.clientWidth || 1));
    if (!l || !t) return;
    muatGambar(src).then((g) => {
      if (batal) return;
      catMinyak(g, k, l, t);
      k.classList.add('gs-jadi');
    }).catch(() => { /* foto asli di bawah kanvas tetap tampil */ });
    return () => { batal = true; };
  }, [src]);
  if (!src) return <div className="gs-inisial" role="img" aria-label={alt}><span aria-hidden="true">{inisial}</span></div>;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} />
      <canvas ref={kanvas} aria-hidden="true" />
    </>
  );
}
