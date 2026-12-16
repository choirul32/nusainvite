'use client';

import { motion } from 'motion/react';
import { layar } from '@/components/gerak';

/* Transisi antar layar dasbor (fade + geser 8px, ≤180ms). template.tsx dipasang ulang
   tiap navigasi, jadi animasinya jalan per halaman. Data tetap dirender server; animasi
   hanya membungkus. Kurangi gerak: diatur MotionConfig di kerangka. */
export default function TemplateDasbor({ children }: { children: React.ReactNode }) {
  return (
    <motion.div variants={layar} initial="awal" animate="tampil">
      {children}
    </motion.div>
  );
}
