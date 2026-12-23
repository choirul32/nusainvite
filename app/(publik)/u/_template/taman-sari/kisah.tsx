'use client';

import { useEffect, useRef } from 'react';
import type { DataKisah } from '../popup-jawa/tipe';

/* Kisah di lorong bawah tanah: blencong menyala saat momennya sampai di layar, berayun saat diketuk.
   Teks selalu terbaca, termasuk sebelum lampu menyala. */
export default function Kisah({ kisah }: { kisah: DataKisah[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((daftar) => {
      for (const d of daftar) if (d.isIntersecting) { d.target.classList.add('ts-nyala'); io.unobserve(d.target); }
    }, { rootMargin: '0px 0px -30% 0px' });
    for (const li of el.children) io.observe(li);
    return () => io.disconnect();
  }, []);

  return (
    <ol className="ts-kisah" ref={ref}>
      {kisah.map((k, i) => (
        <li key={i}>
          <div
            className="ts-lentera" aria-hidden="true"
            onClick={(e) => { const l = e.currentTarget; l.classList.remove('ts-ayun'); void l.offsetWidth; l.classList.add('ts-ayun'); }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/taman-sari/gambar/lentera.webp" alt="" width={280} height={519} loading="lazy" />
          </div>
          {k.tahun ? <b className={k.tahun.length > 6 ? 'ts-panjang' : undefined}>{k.tahun}</b> : null}
          <h3>{k.judul}</h3>
          {k.teks ? <p>{k.teks}</p> : null}
        </li>
      ))}
    </ol>
  );
}
