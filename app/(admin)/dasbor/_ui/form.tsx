'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { useFormStatus } from 'react-dom';

type Aksi = (f: FormData) => void | Promise<void>;

/* Tombol kirim yang mati selama aksi berjalan, supaya tidak terkirim dua kali. */
export function TombolKirim({ children, kelas = 'ds-tombol-utama', penuh, className }: {
  children: React.ReactNode; kelas?: string; penuh?: boolean;
  /** Kelas penuh (layar v2); menggantikan `kelas`. */
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className ?? `ds-tombol ${kelas}${penuh ? ' ds-tombol-penuh' : ''}`} disabled={pending} aria-busy={pending || undefined}>
      {pending ? 'Memproses…' : children}
    </button>
  );
}

/* Form native (method=post ke route) yang mematikan tombolnya setelah dikirim, supaya tidak
   terkirim dua kali. useFormStatus tidak bekerja untuk action berupa URL, jadi status
   dipegang di sini. Tombol dimatikan setelah event submit selesai (setTimeout) agar nilai
   tombol dan formAction tetap ikut terkirim. */
const KirimNatif = createContext(false);

export function FormNatif({ action, children, konfirmasi, style, className }: {
  action: string; children: React.ReactNode; konfirmasi?: string;
  style?: React.CSSProperties; className?: string;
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
      style={style}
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
export function TombolNatif({ children, kelas = 'ds-tombol-utama', formAction, gaya, teksProses = 'Memproses…', className }: {
  children: React.ReactNode; kelas?: string; formAction?: string; gaya?: React.CSSProperties; teksProses?: string;
  /** Kelas penuh (layar v2); menggantikan `kelas`. */
  className?: string;
}) {
  const kirim = useContext(KirimNatif);
  return (
    <button
      type="submit"
      formAction={formAction}
      className={className ?? (kelas ? `ds-tombol ${kelas}` : undefined)}
      style={gaya}
      disabled={kirim}
      aria-busy={kirim || undefined}
    >
      {kirim ? teksProses : children}
    </button>
  );
}

/* Aksi penting (Lunas, Terbitkan) lewat dialog konfirmasi dulu.
   `action` berupa URL = form native POST; `children` = input tersembunyi tambahan. */
export function Konfirmasi({ action, label, judul, teks, labelYa, kelas = 'ds-tombol-utama', kelasPemicu, children }: {
  action: Aksi | string; label: string; judul: string; teks: string; labelYa: string; kelas?: string;
  /** Kelas tombol pembuka bila beda dari tombol Ya. */
  kelasPemicu?: string; children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const batal = <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Batal</button>;
  return (
    <>
      <button type="button" className={`ds-tombol ${kelasPemicu ?? kelas}`} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="ds-dialog" aria-label={judul}>
        <h2>{judul}</h2>
        <p>{teks}</p>
        {typeof action === 'string' ? (
          <FormNatif action={action} className="ds-aksi">
            {children}
            {batal}
            <TombolNatif kelas={kelas}>{labelYa}</TombolNatif>
          </FormNatif>
        ) : (
          <form action={action} className="ds-aksi">
            {children}
            {batal}
            <TombolKirim kelas={kelas}>{labelYa}</TombolKirim>
          </form>
        )}
      </dialog>
    </>
  );
}
