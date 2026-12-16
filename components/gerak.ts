import type { Transition, Variants } from 'motion/react';

/* Preset motion dasbor (redesign v2). Semua ≤180ms dan hanya opacity/transform supaya murah.
   Komponen yang memakai preset ini wajib membungkus pohonnya dengan <MotionConfig
   reducedMotion="user"> (sudah dipasang di kerangka dasbor), jadi animasi transform mati
   otomatis saat pengguna memilih kurangi gerak. Animasi tidak pernah menunda data. */

export const cepat: Transition = { duration: 0.15, ease: [0.2, 0, 0, 1] };
export const sedang: Transition = { duration: 0.18, ease: [0.2, 0, 0, 1] };

/** Transisi antar layar: fade + geser 8px. */
export const layar: Variants = {
  awal: { opacity: 0, y: 8 },
  tampil: { opacity: 1, y: 0, transition: sedang },
};

/** Baris daftar yang masuk/keluar (AnimatePresence + layout). */
export const baris: Variants = {
  awal: { opacity: 0, y: 4 },
  tampil: { opacity: 1, y: 0, transition: cepat },
  keluar: { opacity: 0, height: 0, transition: cepat },
};

/** Progres langkah editor (lebar bar). */
export const progres: Transition = { type: 'spring', stiffness: 260, damping: 30 };
