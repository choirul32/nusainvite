'use client';

import { AnimatePresence, motion } from 'motion/react';

/* Lightbox galeri: buka satu foto, panah kiri/kanan, Esc menutup. */
export default function Lightbox({
  foto, jumlah, keterangan, srcFoto, kurangi, onTutup, onGeser,
}: {
  foto: number | null;
  jumlah: number;
  keterangan: string[];
  srcFoto: (i: number) => string;
  kurangi: boolean;
  onTutup: () => void;
  onGeser: (i: number) => void;
}) {
  return (
    <AnimatePresence>
      {foto !== null && foto < jumlah && (
        <motion.div
          className="tb-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri foto"
          initial={kurangi ? undefined : { opacity: 0 }}
          animate={kurangi ? undefined : { opacity: 1 }}
          exit={kurangi ? undefined : { opacity: 0 }}
          onClick={onTutup}
        >
          <button type="button" className="tb-lightbox-tutup" onClick={onTutup} aria-label="Tutup">✕</button>
          {jumlah > 1 && (
            <button
              type="button"
              className="tb-lightbox-panah tb-lightbox-kiri"
              onClick={(e) => { e.stopPropagation(); onGeser((foto - 1 + jumlah) % jumlah); }}
              aria-label="Foto sebelumnya"
            >‹</button>
          )}
          <motion.figure
            key={foto}
            className="tb-lightbox-foto"
            initial={kurangi ? undefined : { opacity: 0, scale: 0.94 }}
            animate={kurangi ? undefined : { opacity: 1, scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={srcFoto(foto)} alt={keterangan[foto] || `Momen ${foto + 1}`} />
            <figcaption>{keterangan[foto] || `Momen ${foto + 1}`} · {foto + 1}/{jumlah}</figcaption>
          </motion.figure>
          {jumlah > 1 && (
            <button
              type="button"
              className="tb-lightbox-panah tb-lightbox-kanan"
              onClick={(e) => { e.stopPropagation(); onGeser((foto + 1) % jumlah); }}
              aria-label="Foto berikutnya"
            >›</button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
