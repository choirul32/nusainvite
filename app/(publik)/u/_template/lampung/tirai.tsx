'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { KAIN_PEMBUKA } from './motif';
import { gambarTusuk, susunKain, urutkan } from './sulam';

/* Dua belah tirai tapis. Sulaman dihitung untuk satu sisi, digambar ke kanvas kanan, dan sisi kiri
   memakai gambar yang sama dengan CSS dicerminkan. Tusukan ditambahkan bertahap tanpa menghapus
   kanvas, jadi tiap frame hanya menggambar bagian yang baru. */

/** `sulam` = lama menyulam (ms); `mulai` menjadi true ketika siger diketuk. */
export default function Tirai({ sulam, mulai }: { sulam: number; mulai: boolean }) {
  const kiri = useRef<HTMLCanvasElement>(null);
  const kanan = useRef<HTMLCanvasElement>(null);
  const siap = useRef<ReturnType<typeof siapkan>>(null);

  useEffect(() => {
    siap.current = siapkan(kiri, kanan);
    siap.current?.semua(0.13);
  }, []);

  useEffect(() => {
    const kain = siap.current;
    if (!kain || !mulai) return;
    let bingkai = 0;
    let sudah = 0;
    const awal = performance.now();
    const langkah = (kini: number) => {
      const p = Math.min(1, (kini - awal) / Math.max(1, sulam));
      const sampai = Math.floor(kain.jumlah * p * p * (3 - 2 * p));
      kain.gambar(sudah, sampai);
      sudah = sampai;
      if (p < 1) bingkai = requestAnimationFrame(langkah);
    };
    bingkai = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(bingkai);
  }, [mulai, sulam]);

  return (
    <>
      <div className="lp-tirai lp-tirai-kiri"><canvas ref={kiri} aria-hidden="true" /></div>
      <div className="lp-tirai lp-tirai-kanan"><canvas ref={kanan} aria-hidden="true" /></div>
    </>
  );
}

function siapkan(kiri: RefObject<HTMLCanvasElement | null>, kanan: RefObject<HTMLCanvasElement | null>) {
  const kanvas = [kiri.current, kanan.current];
  const [a, b] = kanvas;
  const ca = a?.getContext('2d');
  const cb = b?.getContext('2d');
  if (!a || !b || !ca || !cb) return null;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const lebar = b.clientWidth;
  const tinggi = b.clientHeight;
  const sel = Math.max(5, Math.min(9, lebar / 38));
  const u = Math.round(sel * dpr);
  const kolom = Math.ceil((lebar * dpr) / u);
  const baris = Math.ceil((tinggi * dpr) / u);
  const tusuk = urutkan(susunKain(KAIN_PEMBUKA, kolom, baris), baris);
  for (const k of [a, b]) { k.width = Math.round(lebar * dpr); k.height = Math.round(tinggi * dpr); }
  const gambar = (dari: number, sampai: number) => {
    for (let i = dari; i < sampai; i++) { gambarTusuk(ca, tusuk[i], u); gambarTusuk(cb, tusuk[i], u); }
  };
  return {
    jumlah: tusuk.length,
    gambar,
    /** Bayangan pola samar, terlihat sebelum disulam. */
    semua: (alfa: number) => {
      ca.globalAlpha = alfa; cb.globalAlpha = alfa;
      gambar(0, tusuk.length);
      ca.globalAlpha = 1; cb.globalAlpha = 1;
    },
  };
}
