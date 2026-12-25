'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { hentak } from './bunyi';

/** Gambar atau foto yang ditenun baris demi baris saat terlihat; teropong kecil menyilang di garisnya. */
export default function Tenunan({ ke = 0, kelas = '', children }: { ke?: number; kelas?: string; children: ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const x = el.current;
    if (!x) return;
    let ada = true;
    /* Gambar yang masih tertutup dianggap peramban belum terlihat, jadi unduhannya dipancing di sini. */
    const dekat = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { dekat.disconnect(); x.querySelectorAll('img').forEach((g) => { g.loading = 'eager'; }); } }, { rootMargin: '80% 0px' });
    const tampak = new IntersectionObserver((e) => {
      if (!e[e.length - 1].isIntersecting) return;
      tampak.disconnect();
      const g = x.querySelector('img');
      void Promise.race([g?.decode().catch(() => null), new Promise((r) => setTimeout(r, g ? 3000 : 0))]).then(() => { if (ada) { x.setAttribute('data-tenun', ''); hentak(ke); } });
    }, { rootMargin: '0px 0px -24% 0px' });
    dekat.observe(x); tampak.observe(x);
    return () => { ada = false; dekat.disconnect(); tampak.disconnect(); };
  }, [ke]);
  return <div ref={el} className={`pb-tenunan ${kelas}`}><div>{children}</div><i aria-hidden="true" /></div>;
}
