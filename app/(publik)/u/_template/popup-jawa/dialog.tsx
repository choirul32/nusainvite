'use client';

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';

/* Pembungkus <dialog> bawaan: dibuka lewat showModal saat `terbuka`, ditutup lewat Escape,
   klik latar, atau onTutup. Fokus kembali ke pemicu ditangani peramban. */

type Props = {
  terbuka: boolean;
  onTutup: () => void;
  kelas?: string;
  label?: string;
  labelledBy?: string;
  onTombol?: (e: KeyboardEvent<HTMLDialogElement>) => void;
  children: ReactNode;
};

export default function Dialog({ terbuka, onTutup, kelas, label, labelledBy, onTombol, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (terbuka && !el.open) el.showModal();
    else if (!terbuka && el.open) el.close();
  }, [terbuka]);

  return (
    <dialog
      ref={ref} className={kelas} aria-label={label} aria-labelledby={labelledBy}
      onClose={onTutup} onKeyDown={onTombol}
      onClick={(e) => { if (e.target === e.currentTarget) onTutup(); }}
    >
      {terbuka ? children : null}
    </dialog>
  );
}
