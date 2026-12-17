'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useFormStatus } from 'react-dom';

/* Tombol kirim yang mati selama aksi berjalan, supaya tidak terkirim dua kali. */
export function TombolKirim({ children, className }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending} aria-busy={pending || undefined}>
      {pending ? 'Memproses…' : children}
    </button>
  );
}

/* Form native (method=post ke route) yang mematikan tombolnya setelah dikirim, supaya tidak
   terkirim dua kali. useFormStatus tidak bekerja untuk action berupa URL, jadi status
   dipegang di sini. Tombol dimatikan setelah event submit selesai (setTimeout) agar nilai
   tombol dan formAction tetap ikut terkirim. */
const KirimNatif = createContext(false);

export function FormNatif({ action, children, konfirmasi, className }: {
  action: string; children: React.ReactNode; konfirmasi?: string;
  className?: string;
}) {
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    /* Kembali dari riwayat (bfcache): buka lagi tombolnya. */
    const buka = (e: PageTransitionEvent) => { if (e.persisted) setKirim(false); };
    window.addEventListener('pageshow', buka);
    return () => window.removeEventListener('pageshow', buka);
  }, []);
  return (
    <form
      action={action}
      method="post"
      className={className}
      onSubmit={(e) => {
        if (kirim) { e.preventDefault(); return; }
        if (konfirmasi && !window.confirm(konfirmasi)) { e.preventDefault(); return; }
        setTimeout(() => setKirim(true), 0);
      }}
    >
      <KirimNatif.Provider value={kirim}>{children}</KirimNatif.Provider>
    </form>
  );
}

/* Tombol submit untuk <FormNatif>. */
export function TombolNatif({ children, formAction, teksProses = 'Memproses…', className }: {
  children: React.ReactNode; formAction?: string; teksProses?: string; className?: string;
}) {
  const kirim = useContext(KirimNatif);
  return (
    <button
      type="submit"
      formAction={formAction}
      className={className}
      disabled={kirim}
      aria-busy={kirim || undefined}
    >
      {kirim ? teksProses : children}
    </button>
  );
}
