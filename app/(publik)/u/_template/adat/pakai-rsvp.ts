'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { getar } from '../popup-jawa/gerak';
import { kirimRsvp } from '../popup-jawa/kirim';
import type { DataRsvp } from '../popup-jawa/tipe';

/* Logika konfirmasi hadir seri adat. Tampilan (payung, lontar, bunga emas, roti, panji) milik tiap
   template; yang dibagi hanya keadaan form, pengiriman, dan pesan status. */

export type Pilihan = 'hadir' | 'tidak' | '';
export type Status = { teks: string; galat: boolean };

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

/** `saatHadir` dipanggil ketika tamu baru saja menyatakan hadir (bukan saat halaman dimuat). */
export function useRsvp(d: DataRsvp, saatHadir?: () => void) {
  const router = useRouter();
  const umum = !d.tokenRsvp && !d.pratinjau;
  const lama = umum ? [] : d.sesi.filter((s) => s.jawaban);
  const [pilih, setPilih] = useState<Record<string, Pilihan>>(() => Object.fromEntries(d.sesi.map((s) => [s.id, umum ? '' : s.jawaban?.status ?? ''])));
  const [jumlah, setJumlah] = useState(() => Math.min(d.kuota, Math.max(1, lama.find((s) => s.jawaban?.status === 'hadir')?.jawaban?.jumlah ?? 1)));
  /* Jawaban yang sudah tersimpan; gambar mengikuti ini, bukan pilihan yang belum dikirim. */
  const [hasil, setHasil] = useState<'hadir' | 'tidak' | null>(() => (lama.length === 0 ? null : lama.some((s) => s.jawaban?.status === 'hadir') ? 'hadir' : 'tidak'));
  const [baru, setBaru] = useState(false);
  const [kirim, setKirim] = useState(false);
  const [status, setStatus] = useState<Status>(() => (
    d.statusRsvp && d.statusRsvp !== 'ok' ? { teks: dekode(d.statusRsvp), galat: true } : { teks: '', galat: false }
  ));

  const kunci = umum
    ? 'Ini undangan umum. Konfirmasi hadir hanya lewat tautan pribadi dari mempelai.'
    : !d.bisaRsvp && !d.pratinjau ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.' : null;

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim) return;
    const kosong = d.sesi.find((s) => !pilih[s.id]);
    if (kosong) { setStatus({ teks: `Pilih kehadiran untuk ${kosong.nama}.`, galat: true }); return; }
    const form = e.currentTarget;
    siapkanBunyi();
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form);
    setKirim(false);
    if (!r.ok) { setStatus({ teks: r.teks, galat: true }); return; }
    const hadir = d.sesi.some((s) => pilih[s.id] === 'hadir');
    setStatus({ teks: d.pratinjau ? 'Pratinjau: konfirmasi tidak dikirim.' : 'Konfirmasi tersimpan. Kirim ulang bila ada perubahan.', galat: false });
    if (hadir && hasil !== 'hadir') { setBaru(true); getar([15, 60, 25]); saatHadir?.(); }
    setHasil(hadir ? 'hadir' : 'tidak');
    if (!d.pratinjau) router.refresh();
  };

  return { umum, tamu: d.namaTamu || 'Tamu', pilih, setPilih, jumlah, setJumlah, hasil, baru, kirim, status, kunci, saatKirim };
}

export type KeadaanRsvp = ReturnType<typeof useRsvp>;
