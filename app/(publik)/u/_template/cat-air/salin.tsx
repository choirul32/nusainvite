'use client';

import { useState } from 'react';

/* Tombol salin nomor rekening/alamat. Bila clipboard ditolak, teks tetap terlihat di kartu. */
export default function Salin({ teks, label }: { teks: string; label: string }) {
  const [status, setStatus] = useState<'diam' | 'ok' | 'gagal'>('diam');

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      setStatus('ok');
    } catch {
      setStatus('gagal');
    }
    window.setTimeout(() => setStatus('diam'), 2000);
  }

  return (
    <button type="button" className="ca-tombol ca-tombol-kecil" onClick={salin} aria-live="polite">
      {status === 'ok' ? 'Tersalin' : status === 'gagal' ? 'Salin manual' : label}
    </button>
  );
}
