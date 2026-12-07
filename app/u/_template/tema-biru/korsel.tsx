'use client';

import type { IsiHalaman } from './tipe';

/* Korsel halaman: satu trek mendatar, bar progres, titik navigasi, dan pengumuman
   layar-baca. Semua gerakan/gesekan dihitung induk dan diteruskan lewat props. */
export default function Korsel({
  halaman, aktif, geser, menarik, lebar, nama, trek,
  onMulaiGeser, onGerakGeser, onLepasGeser, onKeHalaman,
}: {
  halaman: IsiHalaman[];
  aktif: number;
  geser: number;
  menarik: boolean;
  lebar: number;
  nama: string;
  trek: React.RefObject<HTMLDivElement | null>;
  onMulaiGeser: (e: React.PointerEvent) => void;
  onGerakGeser: (e: React.PointerEvent) => void;
  onLepasGeser: (e: React.PointerEvent) => void;
  onKeHalaman: (i: number) => void;
}) {
  const total = halaman.length;

  return (
    <div className="tb-layar">
      <div
        className={`tb-sheet${menarik ? ' tb-sheet-tarik' : ''}`}
        ref={trek}
        tabIndex={0}
        role="region"
        aria-roledescription="korsel"
        aria-label={`Undangan ${nama}`}
        onPointerDown={onMulaiGeser}
        onPointerMove={onGerakGeser}
        onPointerUp={onLepasGeser}
        onPointerCancel={onLepasGeser}
        style={{
          transform: `translate3d(calc(${-aktif * 100}% + ${geser}px), 0, 0)`,
          transition: menarik ? 'none' : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {halaman.map((h, i) => (
          <section
            key={h.kunci}
            className="tb-halaman"
            role="group"
            aria-roledescription="halaman"
            aria-label={`${i + 1} dari ${total}: ${h.judul}`}
          >
            <div className="tb-isi">{h.isi}</div>
          </section>
        ))}
      </div>

      <div className="tb-progres" aria-hidden>
        <span style={{ width: `${Math.min(100, Math.max(4, ((aktif + -geser / lebar) / Math.max(1, total - 1)) * 100))}%` }} />
      </div>

      <nav className="tb-nav" aria-label="Navigasi halaman undangan">
        <button type="button" className="tb-panah" onClick={() => onKeHalaman(aktif - 1)} disabled={aktif === 0} aria-label="Halaman sebelumnya">‹</button>
        <div className="tb-titik-wadah">
          {halaman.map((h, i) => (
            <button
              key={h.kunci}
              type="button"
              className="tb-titik"
              onClick={() => onKeHalaman(i)}
              aria-current={i === aktif}
              aria-label={`Halaman ${i + 1}: ${h.judul}`}
            />
          ))}
        </div>
        <button type="button" className="tb-panah" onClick={() => onKeHalaman(aktif + 1)} disabled={aktif >= total - 1} aria-label="Halaman berikutnya">›</button>
      </nav>
      <p className="tb-sr" aria-live="polite">
        {halaman[aktif] ? `Halaman ${aktif + 1} dari ${total}: ${halaman[aktif].judul}` : ''}
      </p>
    </div>
  );
}
