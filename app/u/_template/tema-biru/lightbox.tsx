'use client';

import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { AsalFoto } from './tipe';

/* Lightbox galeri: buka satu foto, panah kiri/kanan, Esc menutup, geser di HP.
   Selama terbuka, fokus berpindah ke tombol tutup, tetap di dalam dialog (Tab),
   lalu kembali ke elemen asal saat ditutup. */
export default function Lightbox({
  foto, jumlah, keterangan, srcFoto, kurangi, asal, onTutup, onGeser,
}: {
  foto: number | null;
  jumlah: number;
  keterangan: string[];
  srcFoto: (i: number) => string;
  kurangi: boolean;
  asal?: AsalFoto | null;
  onTutup: () => void;
  onGeser: (i: number) => void;
}) {
  const kotak = useRef<HTMLDivElement>(null);
  const tombolTutup = useRef<HTMLButtonElement>(null);
  const mulaiGeser = useRef<number | null>(null);
  const terbuka = foto !== null && foto < jumlah;

  useEffect(() => {
    if (!terbuka) return;
    const sebelum = document.activeElement as HTMLElement | null;
    tombolTutup.current?.focus();
    return () => sebelum?.focus?.();
  }, [terbuka]);

  /* Tab tidak boleh keluar dari dialog. */
  useEffect(() => {
    if (!terbuka) return;
    const el = kotak.current;
    if (!el) return;
    const jebak = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const fokus = Array.from(
        el.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])'),
      ).filter((n) => !n.hasAttribute('disabled'));
      if (fokus.length === 0) return;
      const pertama = fokus[0];
      const terakhir = fokus[fokus.length - 1];
      if (e.shiftKey && document.activeElement === pertama) {
        e.preventDefault();
        terakhir.focus();
      } else if (!e.shiftKey && document.activeElement === terakhir) {
        e.preventDefault();
        pertama.focus();
      }
    };
    el.addEventListener('keydown', jebak);
    return () => el.removeEventListener('keydown', jebak);
  }, [terbuka]);

  const keFoto = (arah: 1 | -1) => {
    if (foto === null || jumlah < 2) return;
    onGeser((foto + arah + jumlah) % jumlah);
  };

  /* Mulai dari kotak thumbnail agar terasa foto itu "terbang" membesar. */
  const awal = (() => {
    if (kurangi) return undefined;
    if (typeof window === 'undefined' || !asal) return { opacity: 0, scale: 0.92 };
    const lebarAkhir = Math.min(1040, window.innerWidth * 0.92);
    return {
      opacity: 0.35,
      scale: Math.min(1, Math.max(0.16, asal.width / lebarAkhir)),
      x: asal.x + asal.width / 2 - window.innerWidth / 2,
      y: asal.y + asal.height / 2 - window.innerHeight / 2,
    };
  })();

  return (
    <AnimatePresence>
      {terbuka && (
        <motion.div
          ref={kotak}
          className="tb-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri foto"
          initial={kurangi ? undefined : { opacity: 0 }}
          animate={kurangi ? undefined : { opacity: 1 }}
          exit={kurangi ? undefined : { opacity: 0 }}
          onClick={onTutup}
        >
          <button ref={tombolTutup} type="button" className="tb-lightbox-tutup" onClick={onTutup} aria-label="Tutup">✕</button>
          {jumlah > 1 && (
            <button
              type="button"
              className="tb-lightbox-panah tb-lightbox-kiri"
              onClick={(e) => { e.stopPropagation(); keFoto(-1); }}
              aria-label="Foto sebelumnya"
            >‹</button>
          )}
          <motion.figure
            className="tb-lightbox-foto"
            initial={awal}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            transition={kurangi ? undefined : { type: 'spring', stiffness: 220, damping: 26 }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => { mulaiGeser.current = e.clientX; }}
            onPointerUp={(e) => {
              if (mulaiGeser.current === null) return;
              const dx = e.clientX - mulaiGeser.current;
              mulaiGeser.current = null;
              if (Math.abs(dx) > 40) keFoto(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => { mulaiGeser.current = null; }}
            style={{ touchAction: 'pan-y' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={srcFoto(foto!)} alt={keterangan[foto!] || `Momen ${foto! + 1}`} draggable={false} />
            <figcaption>{keterangan[foto!] || `Momen ${foto! + 1}`} · {foto! + 1}/{jumlah}</figcaption>
          </motion.figure>
          {jumlah > 1 && (
            <button
              type="button"
              className="tb-lightbox-panah tb-lightbox-kanan"
              onClick={(e) => { e.stopPropagation(); keFoto(1); }}
              aria-label="Foto berikutnya"
            >›</button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
