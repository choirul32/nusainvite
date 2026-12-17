'use client';

import { useEffect, useState, useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { TOMBOL } from '../_beranda/gaya';
import { tampilkanToast } from './toast';

/** Tombol v2 (shadcn). Tanpa `varian` = gaya lama `ds-tombol` (layar yang belum diredesain). */
export type Varian = 'default' | 'outline' | 'destructive' | 'secondary';
export const kelasV2 = (varian: Varian, className?: string) => cn(TOMBOL, varian === 'outline' && 'bg-card', className);

/* ---------- Editor: simpan tanpa memuat ulang ---------- */

/* Jumlah form yang punya perubahan belum disimpan. Satu pendengar klik di document
   menahan navigasi lewat tautan (Link Next tidak memicu beforeunload). */
let formKotor = 0;
let pendengarTerpasang = false;
function pasangPenjagaTautan() {
  if (pendengarTerpasang) return;
  pendengarTerpasang = true;
  document.addEventListener('click', (e) => {
    if (formKotor === 0 || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (!window.confirm('Ada perubahan yang belum disimpan. Tinggalkan halaman ini?')) {
      e.preventDefault();
      e.stopPropagation();
    } else {
      formKotor = 0;
    }
  }, true);
  window.addEventListener('beforeunload', (e) => {
    if (formKotor > 0) e.preventDefault();
  });
}

type AksiHasil = (f: FormData) => Promise<{ ok: boolean; pesan: string }>;

/* Form editor: kirim lewat server action yang mengembalikan {ok, pesan}, tampilkan toast,
   posisi layar tetap. Sengaja onSubmit + startTransition (bukan <form action>) supaya React
   tidak mengosongkan isian otomatis, terutama saat simpan gagal.
   `menempel`: tombol Simpan menempel di bawah layar dan aktif hanya saat ada perubahan. */
export function FormSimpan({
  action, children, label = 'Simpan', menempel = false, kosongkan = false, selaluAktif = false,
  kelasTombol = 'ds-tombol-utama', className, konfirmasi, varian,
}: {
  action: AksiHasil; children?: React.ReactNode; label?: string; menempel?: boolean;
  kosongkan?: boolean; selaluAktif?: boolean; kelasTombol?: string; className?: string;
  varian?: Varian;
  /** Pertanyaan konfirmasi sebelum kirim (untuk hapus yang tidak bisa diurungkan). */
  konfirmasi?: string;
}) {
  const [kotor, setKotor] = useState(false);
  const [proses, mulai] = useTransition();

  useEffect(() => {
    pasangPenjagaTautan();
    if (!kotor) return;
    formKotor++;
    return () => { formKotor = Math.max(0, formKotor - 1); };
  }, [kotor]);

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (konfirmasi && !window.confirm(konfirmasi)) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    mulai(async () => {
      try {
        const h = await action(data);
        tampilkanToast(h.pesan, !h.ok);
        if (h.ok) {
          setKotor(false);
          if (kosongkan) form.reset();
        }
      } catch {
        tampilkanToast('Gagal menyimpan. Periksa koneksi lalu coba lagi.', true);
      }
    });
  }

  const mati = proses || (!kotor && !selaluAktif);
  const teks = proses ? 'Menyimpan…' : label;
  const tombol = varian ? (
    <Button type="submit" variant={varian} className={kelasV2(varian)} disabled={mati} aria-busy={proses || undefined}>{teks}</Button>
  ) : (
    <button type="submit" className={`ds-tombol ${kelasTombol}`} disabled={mati} aria-busy={proses || undefined}>{teks}</button>
  );
  const status = proses ? 'Menyimpan…' : kotor ? 'Ada perubahan belum disimpan' : 'Semua tersimpan';

  return (
    <form onSubmit={kirim} onInput={() => setKotor(true)} onChange={() => setKotor(true)} className={className}>
      {children}
      {menempel && varian ? (
        /* Menempel di atas menu bawah HP (56px); data-simpan menggeser toast lama ke atasnya. */
        <div
          data-simpan
          className="sticky bottom-[calc(64px+env(safe-area-inset-bottom))] z-10 -mx-1 mt-1 flex items-center gap-3 rounded-xl bg-sidebar py-2 pr-2 pl-4 text-sidebar-accent-foreground shadow-lg md:bottom-3"
        >
          <span className="flex-1 text-sm" aria-live="polite">{status}</span>
          {tombol}
        </div>
      ) : menempel ? (
        <div className="ds-simpan">
          <span>{status}</span>
          {tombol}
        </div>
      ) : varian ? (
        <div className="flex gap-2">{tombol}</div>
      ) : (
        <div className="ds-form-aksi">{tombol}</div>
      )}
    </form>
  );
}

/* Salin tautan undangan dengan satu ketuk. */
export function TombolSalin({ teks, label = 'Salin link', kelas = 'ds-tombol-utama', varian }: {
  teks: string; label?: string; kelas?: string; varian?: Varian;
}) {
  const salin = () => navigator.clipboard.writeText(teks).then(
    () => tampilkanToast('Link tersalin'),
    () => tampilkanToast('Gagal menyalin. Salin manual: ' + teks, true),
  );
  if (varian) return <Button type="button" variant={varian} className={kelasV2(varian)} onClick={salin}>{label}</Button>;
  return <button type="button" className={`ds-tombol ${kelas}`} onClick={salin}>{label}</button>;
}
