'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

/* Dialog layar penuh. Dirender lewat portal ke akar template karena kertas bertransform membuat
   position: fixed menempel ke kertas, bukan ke layar. Escape/klik latar menutup; fokus kembali ke pemicu. */

type Props = {
  label?: string;
  labelledBy?: string;
  onTutup: () => void;
  onTombol?: (e: KeyboardEvent) => void;
  children: ReactNode;
};

export default function Modal({ label, labelledBy, onTutup, onTombol, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const terbaru = useRef({ onTutup, onTombol });
  useEffect(() => { terbaru.current = { onTutup, onTombol }; });

  useEffect(() => {
    const pemicu = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('button, a')?.focus({ preventScroll: true });
    const tombol = (e: KeyboardEvent) => {
      if (e.key === 'Escape') terbaru.current.onTutup();
      else terbaru.current.onTombol?.(e);
    };
    document.addEventListener('keydown', tombol);
    return () => {
      document.removeEventListener('keydown', tombol);
      pemicu?.focus?.({ preventScroll: true });
    };
  }, []);

  const host = typeof document === 'undefined' ? null : document.querySelector('.sc-akar') ?? document.body;
  if (!host) return null;
  return createPortal(
    <div
      className="sc-modal" ref={ref} role="dialog" aria-modal="true" aria-label={label} aria-labelledby={labelledBy}
      onClick={(e) => { if (e.target === e.currentTarget) onTutup(); }}
    >
      {children}
    </div>,
    host,
  );
}
