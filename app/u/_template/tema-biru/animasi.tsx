'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { IkonPesawatIsi, sisaWaktu } from './ikon';

/* Confetti, hitung mundur, dan dua animasi kecil lain (lepas landas + kode rute).
   Semua menghormati prefers-reduced-motion. */

function kurangiGerak() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/* Transisi "lepas landas" saat undangan dibuka: landasan, garis kecepatan, lalu
   pesawat naik keluar layar. Overlay sengaja opak agar konten di belakangnya tidak
   berkedip; setelah animasi selesai overlay dilepas dan halaman pertama sudah siap. */
export function PesawatTerbang({ onTampil, onSelesai }: { onTampil: () => void; onSelesai: () => void }) {
  useEffect(() => {
    if (kurangiGerak()) {
      onTampil();
      onSelesai();
      return;
    }
    /* Konten dimount sedikit sebelum overlay memudar, jadi animasi halaman
       pertama dan pesawat di rute tiket tetap terlihat, bukan habis di balik layar. */
    const t1 = setTimeout(onTampil, 1350);
    const t2 = setTimeout(onSelesai, 1800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onTampil, onSelesai]);

  return (
    <div className="tbx-landas" aria-hidden>
      <span className="tbx-landas-bintang" />
      <span className="tbx-landas-horizon" />
      <span className="tbx-landas-jalur" />
      <span className="tbx-landas-kilat" />
      <span className="tbx-landas-pesawat"><IkonPesawatIsi size={110} /></span>
    </div>
  );
}

/* Huruf berputar seperti papan jadwal bandara, lalu berhenti di teks aslinya. */
export function KodeBerputar({ teks }: { teks: string }) {
  const [tampil, setTampil] = useState(teks);

  useEffect(() => {
    /* State awal sudah sama dengan teks asli, jadi tidak perlu di-set ulang. */
    if (kurangiGerak()) return;
    const huruf = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    let langkah = 0;
    const t = setInterval(() => {
      langkah += 1;
      setTampil(
        teks
          .split('')
          .map((c, i) => (langkah > 6 + i * 3 ? c : huruf[Math.floor(Math.random() * huruf.length)]))
          .join(''),
      );
      if (langkah > 6 + teks.length * 3) {
        clearInterval(t);
        setTampil(teks);
      }
    }, 55);
    return () => clearInterval(t);
  }, [teks]);

  return <>{tampil}</>;
}

/* Confetti dan hitung mundur: dua animasi kecil yang berdiri sendiri. */

export function Confetti() {
  const warna = ['#004483', '#e0527a', '#f0b429', '#2e9e5b', '#7aa7e0'];
  const potong = Array.from({ length: 36 }, (_, i) => ({
    i,
    x: (i * 97) % 100,
    d: 0.9 + ((i * 37) % 10) / 10,
    tunda: ((i * 13) % 6) / 10,
    putar: ((i * 53) % 720) - 360,
    warna: warna[i % warna.length],
  }));
  return (
    <div className="tb-confetti" aria-hidden>
      {potong.map((p) => (
        <motion.span
          key={p.i}
          style={{ left: `${p.x}%`, background: p.warna }}
          initial={{ y: -20, opacity: 1, rotate: 0 }}
          animate={{ y: '100vh', opacity: [1, 1, 0], rotate: p.putar }}
          transition={{ duration: p.d + 1.2, delay: p.tunda, ease: 'easeIn' }}
        />
      ))}
    </div>
  );
}

/* Hitung mundur: angka bergerak tiap detik — interaksi ringan tanpa menambah dependensi. */
export function HitungMundur({ mulai }: { mulai?: string }) {
  const [sisa, setSisa] = useState<number | null>(null);
  useEffect(() => {
    const tik = () => setSisa(sisaWaktu(mulai));
    tik();
    const t = setInterval(tik, 1000);
    return () => clearInterval(t);
  }, [mulai]);

  if (sisa === null || sisa <= 0) return null;
  const bagian: [number, string][] = [
    [Math.floor(sisa / 86_400_000), 'hari'],
    [Math.floor(sisa / 3_600_000) % 24, 'jam'],
    [Math.floor(sisa / 60_000) % 60, 'menit'],
    [Math.floor(sisa / 1000) % 60, 'detik'],
  ];

  return (
    <div className="tb-hitung" role="timer" aria-label="Sisa waktu menuju acara">
      {bagian.map(([n, label]) => (
        <div className="tb-hitung-sel" key={label}>
          <strong>{String(n).padStart(2, '0')}</strong>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
}
