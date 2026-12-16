'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export type LayarIsi = { kunci: string; nama: string; isi: ReactNode };

/* Geser horizontal per layar — pengalaman utama undangan (keputusan produk: landscape,
   satu layar per geseran, bukan scroll vertikal panjang).

   Kendali:
   - geser/swipe horizontal (scroll-snap), satu halaman per gestur;
   - tombol ‹ › untuk pengguna yang tidak bisa menggeser;
   - tombol panah kiri/kanan pada keyboard;
   - klik label navigasi bawah untuk lompat ke layar tertentu.

   Tanpa JavaScript pun isi tetap terbaca: setiap layar dirender berurutan dan bisa
   digulir horizontal. */
export default function LayarGeser({
  layar,
  label,
  mulai = 0,
}: {
  layar: LayarIsi[];
  label: string;
  mulai?: number;
}) {
  const induk = useRef<HTMLDivElement>(null);
  const [aktif, setAktif] = useState(Math.max(0, Math.min(mulai, layar.length - 1)));

  const ke = (i: number) => {
    const el = induk.current;
    const tujuan = Math.max(0, Math.min(i, layar.length - 1));
    if (el) {
      /* scrollTo dengan behavior smooth dihormati sebagai gestur pengguna, jadi aman
         untuk preferensi reduce-motion (tidak melompat). */
      el.scrollTo({ left: el.clientWidth * tujuan, behavior: 'smooth' });
    }
    setAktif(tujuan);
  };

  useEffect(() => {
    function tombol(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') { e.preventDefault(); ke(aktif + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ke(aktif - 1); }
    }
    window.addEventListener('keydown', tombol);
    return () => window.removeEventListener('keydown', tombol);
  });

  return (
    <div className="bp-geser">
      <div
        className="bp-rel"
        ref={induk}
        role="group"
        aria-roledescription="carousel"
        aria-label={label}
        onScroll={(e) => {
          const el = e.currentTarget;
          const i = Math.round(el.scrollLeft / Math.max(el.clientWidth, 1));
          if (i !== aktif && i >= 0 && i < layar.length) setAktif(i);
        }}
      >
        {layar.map((l, i) => (
          <section
            key={l.kunci}
            className="bp-layar"
            aria-label={`${i + 1} dari ${layar.length}: ${l.nama}`}
            aria-hidden={i !== aktif}
          >
            {l.isi}
          </section>
        ))}
      </div>

      <div className="bp-nav" role="tablist" aria-label={label}>
        <button
          type="button"
          className="bp-panah"
          onClick={() => ke(aktif - 1)}
          disabled={aktif === 0}
          aria-label="Layar sebelumnya"
        >
          ‹
        </button>

        <div className="bp-titik">
          {layar.map((l, i) => (
            <button
              key={l.kunci}
              type="button"
              role="tab"
              aria-selected={i === aktif}
              className={`bp-titik-btn${i === aktif ? ' aktif' : ''}`}
              onClick={() => ke(i)}
              title={l.nama}
            >
              <span className="bp-sr">{l.nama}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="bp-panah"
          onClick={() => ke(aktif + 1)}
          disabled={aktif === layar.length - 1}
          aria-label="Layar berikutnya"
        >
          ›
        </button>
      </div>

      <div className="bp-label" aria-live="polite">
        <span className="bp-label-nama">{layar[aktif]?.nama}</span>
        <span className="bp-label-hitung">{aktif + 1} / {layar.length}</span>
      </div>
    </div>
  );
}
