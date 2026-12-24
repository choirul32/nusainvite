'use client';

import { useState, type FormEvent } from 'react';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { kirimUcapan } from '../popup-jawa/kirim';
import type { DataUcapan } from '../popup-jawa/tipe';
import type { Status } from './pakai-rsvp';

/* Logika doa dan ucapan seri adat: daftar, ucapan yang sedang dibaca, dan pengiriman. Kiriman lokal
   disembunyikan begitu daftar dari server sudah memuatnya. */

export type Doa = DataUcapan['daftar'][number];

/** `terima` = kalimat setelah doa terkirim; `saatTerkirim` untuk gerak dan bunyi template. */
export function useUcapan(d: DataUcapan, terima: string, saatTerkirim?: (id: string) => void) {
  const [baru, setBaru] = useState<Doa[]>([]);
  const [pilih, setPilih] = useState<string | null>(null);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [status, setStatus] = useState<Status>({ teks: '', galat: false });
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.nama === b.nama && x.pesan.trim() === b.pesan));
  const semua = [...lokal, ...d.daftar];
  const aktif = semua.find((u) => u.id === pilih) ?? null;

  const saatKirim = async (e: FormEvent) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setStatus({ teks: 'Tulis doa minimal 3 huruf.', galat: true }); return; }
    siapkanBunyi();
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!r.ok) { setStatus({ teks: r.teks, galat: true }); return; }
    const id = `lokal-${Date.now()}`;
    setBaru((b) => [{ id, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPilih(id);
    setPesan('');
    setStatus({ teks: d.pratinjau ? 'Pratinjau: doa tidak dikirim.' : terima, galat: false });
    saatTerkirim?.(id);
  };

  return { bisa: Boolean(d.tokenUcapan || d.pratinjau), nama: d.namaTamu || 'Anda', semua, aktif, setPilih, pesan, setPesan, kirim, status, saatKirim };
}

export type KeadaanUcapan = ReturnType<typeof useUcapan>;
