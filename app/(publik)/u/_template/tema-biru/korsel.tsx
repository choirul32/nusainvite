'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { IkonPesawatIsi } from './ikon';
import type { IsiHalaman } from './tipe';

/* Korsel halaman: satu trek mendatar, bar progres, titik navigasi, pesawat penunjuk,
   dan pengumuman layar-baca. Semua gerakan/gesekan dihitung induk dan diteruskan
   lewat props.

   Di sini juga dijalankan "pas satu layar": tiap halaman diberi zoom turun bila
   isinya lebih tinggi dari tinggi halaman, supaya tamu tidak perlu menggulir.
   Batas bawah zoom 0.72 agar teks tetap terbaca. */
/* Stempel besar di latar tiap halaman — muncul seperti cap saat halaman aktif. */
const STEMPEL: Record<string, string> = {
  profil: 'ITINERARY',
  kisah: 'APPROVED',
  lokasi: 'GATE',
  amplop: 'TANDA KASIH',
  rsvp: 'CHECK-IN',
  ucapan: 'POSTCARD',
};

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

  /* --- pas satu layar (auto-fit) --- */
  const pasRef = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const sheet = trek.current;
    if (!sheet) return;

    const pas = () => {
      Array.from(sheet.children).forEach((anak) => {
        const hal = anak as HTMLElement;
        /* Stempel latar juga anak langsung halaman; ukur isi yang sebenarnya. */
        const isi = hal.querySelector<HTMLElement>('.tb-isi');
        if (!isi) return;

        isi.style.setProperty('zoom', '1');
        isi.style.maxWidth = '';
        isi.style.minHeight = '';

        /* Di portrait biarkan mengalir; zoom hanya untuk mendatar. */
        if (window.innerHeight > window.innerWidth || !hal.clientHeight) return;

        const gaya = getComputedStyle(hal);
        const muat = hal.clientHeight - parseFloat(gaya.paddingTop || '0') - parseFloat(gaya.paddingBottom || '0');
        let z = 1;
        while (z > 0.72 && isi.getBoundingClientRect().height > muat) {
          z -= 0.02;
          isi.style.setProperty('zoom', String(z));
          /* Lebar ikut dikali supaya isi tetap memakai ruang penuh halaman. */
          isi.style.maxWidth = 760 / z + 'px';
        }
        /* Tinggi seragam antarhalaman; dikurangi sedikit agar pembulatan tidak
           memunculkan gulir 1-6px. */
        isi.style.minHeight = Math.max(0, Math.floor(muat / z) - 8) + 'px';
      });
    };

    pasRef.current = pas;
    pas();
    /* Ulangi setelah font/gambar selesai dimuat — tinggi masih bisa berubah. */
    const tunda = setTimeout(pas, 150);
    window.addEventListener('resize', pas);
    return () => {
      clearTimeout(tunda);
      window.removeEventListener('resize', pas);
    };
  }, [trek]);

  /* Ukuran atau halaman aktif berubah → hitung ulang. */
  useEffect(() => {
    pasRef.current();
  }, [aktif, total, lebar]);

  const fraksi = total > 1 ? aktif / (total - 1) : 0;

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
            className={`tb-halaman${i === aktif ? ' tbx-aktif' : ''}`}
            role="group"
            aria-roledescription="halaman"
            aria-label={`${i + 1} dari ${total}: ${h.judul}`}
            aria-hidden={i !== aktif}
            inert={i !== aktif}
          >
            {STEMPEL[h.kunci] && <span className="tb-stempel" aria-hidden>{STEMPEL[h.kunci]}</span>}
            <div className="tb-isi">{h.isi}</div>
          </section>
        ))}
      </div>

      <div className="tb-progres" aria-hidden>
        <span
          style={{
            width: `${Math.min(100, Math.max(4, ((aktif + -geser / lebar) / Math.max(1, total - 1)) * 100))}%`,
          }}
        />
      </div>

      {/* Pesawat penunjuk posisi halaman, di atas bar progres. */}
      <div
        className="tbx-penunjuk"
        aria-hidden
        style={{ left: `calc(14px + (100% - 28px) * ${fraksi})` }}
      >
        <IkonPesawatIsi size={18} />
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
