'use client';

import { useRef, useState } from 'react';
import type { Bab } from './data';
import { Halaman, Stabilo } from './umum';

/* Buku pelajaran: tiap momen Kisah satu lembar yang dibalik lewat tombol, ketukan sisi, atau geseran.
   Semua lembar menempati sel grid yang sama, jadi tinggi buku mengikuti teks terpanjang. */

export default function Cerita({ bab }: { bab: Bab[] }) {
  const [hal, setHal] = useState(0);
  const x0 = useRef<number | null>(null);
  const balik = (d: number) => setHal((h) => Math.max(0, Math.min(bab.length - 1, h + d)));
  const banyak = bab.length > 1;

  return (
    <Halaman id="cerita" label="Buku Pelajaran" judul={<>Pelajaran <Stabilo>kisah kami</Stabilo></>}>
      {banyak ? <p className="rc-kecil">Ketuk sisi kanan atau geser untuk membalik halaman.</p> : null}
      <div
        className="rc-buku" aria-live="polite"
        onPointerDown={(e) => { x0.current = e.clientX; }}
        onPointerCancel={() => { x0.current = null; }}
        onPointerUp={(e) => {
          if (x0.current === null) return;
          const dx = e.clientX - x0.current;
          x0.current = null;
          if (Math.abs(dx) > 40) { balik(dx < 0 ? 1 : -1); return; }
          const r = e.currentTarget.getBoundingClientRect();
          balik(e.clientX > r.left + r.width / 2 ? 1 : -1);
        }}
      >
        {bab.map((b, i) => (
          <article
            key={i} className={`rc-lembar${i < hal ? ' rc-balik' : ''}`} aria-hidden={i !== hal}
            style={{ zIndex: bab.length - i }}
          >
            <p className="rc-kelas">{b.kelas}</p>
            {b.judul ? <h3>{b.judul}</h3> : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.gambar} alt="" width={600} height={600} loading="lazy" draggable={false} />
            {b.teks ? <p className="rc-teks-bab">{b.teks}</p> : null}
            <span className="rc-no" aria-hidden="true">{i + 1}</span>
          </article>
        ))}
      </div>
      {banyak ? (
        <div className="rc-kendali">
          <button className="rc-tombol rc-putih" type="button" aria-label="Halaman sebelumnya" disabled={hal === 0} onClick={() => balik(-1)}>←</button>
          <div className="rc-titik" aria-hidden="true">{bab.map((_, i) => <i key={i} className={i === hal ? 'rc-aktif' : undefined} />)}</div>
          <button className="rc-tombol rc-putih" type="button" aria-label="Halaman berikutnya" disabled={hal === bab.length - 1} onClick={() => balik(1)}>→</button>
        </div>
      ) : null}
    </Halaman>
  );
}
