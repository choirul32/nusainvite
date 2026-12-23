'use client';

import { useLayoutEffect } from 'react';
import { IkonPesawatIsi } from './ikon';
import type { IsiHalaman } from './tipe';

/* Korsel halaman: satu trek mendatar dan jalur terbang (titik singgah + pesawat) sebagai
   navigasi. Gesekan dihitung kerangka dan diteruskan lewat props.

   "Pas satu layar": semua ukuran di dalam .lv-isi memakai em, jadi isi yang terlalu
   tinggi cukup dikecilkan lewat font-size. Batas bawahnya SKALA_MIN agar tetap terbaca;
   sisanya digulir. Daftar panjang (data-bebas) memang digulir dan tidak ikut diukur. */
const SKALA_MIN = 0.8;

function pasSatuLayar(sheet: HTMLElement) {
  /* Cap yang sedang beranimasi (skala besar) tidak boleh dihitung sebagai luberan. */
  sheet.classList.add('lv-ukur');
  sheet.querySelectorAll<HTMLElement>('.lv-isi').forEach((isi) => {
    isi.style.fontSize = '';
    if (window.innerHeight > window.innerWidth) return;
    const ukur = [isi, ...isi.querySelectorAll<HTMLElement>(':scope > article, .lv-paspor-data, .lv-gulir:not([data-bebas])')];
    const luber = () => ukur.some((el) => el.scrollHeight > el.clientHeight + 1);
    for (let k = 0.97; k >= SKALA_MIN && luber(); k -= 0.03) isi.style.fontSize = `${k}em`;
  });
  sheet.classList.remove('lv-ukur');
}

export default function Korsel({
  halaman, aktif, hadir, geser, menarik, nama, trek,
  onMulaiGeser, onGerakGeser, onLepasGeser, onKeHalaman,
}: {
  halaman: IsiHalaman[];
  aktif: number;
  /** Berubah setelah RSVP: tiket mendapat cap, jadi ukurannya dihitung ulang. */
  hadir: boolean;
  geser: number;
  menarik: boolean;
  nama: string;
  trek: React.RefObject<HTMLDivElement | null>;
  onMulaiGeser: (e: React.PointerEvent) => void;
  onGerakGeser: (e: React.PointerEvent) => void;
  onLepasGeser: (e: React.PointerEvent) => void;
  onKeHalaman: (i: number) => void;
}) {
  const total = halaman.length;

  useLayoutEffect(() => {
    const sheet = trek.current;
    if (!sheet) return;
    const pas = () => pasSatuLayar(sheet);
    pas();
    /* Font yang baru selesai dimuat mengubah tinggi teks. */
    let hidup = true;
    void document.fonts?.ready.then(() => { if (hidup) pas(); });
    window.addEventListener('resize', pas);
    return () => {
      hidup = false;
      window.removeEventListener('resize', pas);
    };
  }, [trek, aktif, total, hadir]);

  return (
    <div className="lv-layar">
      <div
        className={`lv-trek${menarik ? ' lv-trek-tarik' : ''}`}
        ref={trek}
        tabIndex={0}
        role="region"
        aria-roledescription="korsel"
        aria-label={`Undangan ${nama}`}
        onPointerDown={onMulaiGeser}
        onPointerMove={onGerakGeser}
        onPointerUp={onLepasGeser}
        onPointerCancel={onLepasGeser}
        style={{ transform: `translate3d(calc(${-aktif * 100}% + ${geser}px), 0, 0)` }}
      >
        {halaman.map((h, i) => (
          <section
            key={h.kunci}
            className={`lv-halaman lv-hal-${h.kunci}${i === aktif ? ' lv-aktif' : ''}`}
            role="group"
            aria-roledescription="halaman"
            aria-label={`${i + 1} dari ${total}: ${h.judul}`}
            aria-hidden={i !== aktif}
            inert={i !== aktif}
          >
            <div className="lv-isi">{h.isi}</div>
          </section>
        ))}
      </div>

      <nav className="lv-nav" aria-label="Navigasi halaman undangan">
        <button type="button" className="lv-panah" onClick={() => onKeHalaman(aktif - 1)} disabled={aktif === 0} aria-label="Halaman sebelumnya">‹</button>
        <div className="lv-jalur" style={{ '--ke': aktif, '--dari': total } as React.CSSProperties}>
          <span className="lv-jalur-pesawat" aria-hidden><IkonPesawatIsi size={20} /></span>
          {halaman.map((h, i) => (
            <button
              key={h.kunci}
              type="button"
              className={`lv-singgah${i < aktif ? ' lv-lewat' : ''}`}
              onClick={() => onKeHalaman(i)}
              aria-current={i === aktif}
              aria-label={`Halaman ${i + 1}: ${h.judul}`}
              title={h.judul}
            />
          ))}
        </div>
        <button type="button" className="lv-panah" onClick={() => onKeHalaman(aktif + 1)} disabled={aktif >= total - 1} aria-label="Halaman berikutnya">›</button>
      </nav>
      <p className="lv-sr" aria-live="polite">
        {halaman[aktif] ? `Halaman ${aktif + 1} dari ${total}: ${halaman[aktif].judul}` : ''}
      </p>
    </div>
  );
}
