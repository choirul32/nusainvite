'use client';

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

/* Kartu yang bisa dibalik (profil headliner & kartu akses kado). Ketuk / Enter / Spasi membalik;
   tautan dan tombol di dalamnya tidak ikut membalik. `sorot` = lampu sorot menyapu saat pertama terlihat. */
export default function KartuBalik({ tag = 'div', kelas, label, depan, belakang, sorot, gaya }: {
  tag?: 'div' | 'article';
  kelas: string;
  label: string;
  depan: ReactNode;
  belakang: ReactNode;
  sorot?: boolean;
  gaya?: CSSProperties;
}) {
  const el = useRef<HTMLElement>(null);
  const [balik, setBalik] = useState(false);
  const [masuk, setMasuk] = useState(false);

  useEffect(() => {
    if (!sorot || !el.current || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((entri) => {
      if (entri.some((e) => e.isIntersecting)) { setMasuk(true); io.disconnect(); }
    }, { threshold: 0.55 });
    io.observe(el.current);
    return () => io.disconnect();
  }, [sorot]);

  const Tag = tag as 'div';
  const tekan = (e: KeyboardEvent) => {
    if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return;
    e.preventDefault();
    setBalik((b) => !b);
  };
  return (
    <Tag
      ref={el as React.RefObject<HTMLDivElement>}
      className={`${kelas}${sorot ? ' tk-flip-card' : ''}${balik ? ' tk-flipped' : ''}${masuk ? ' tk-in' : ''}`}
      style={gaya}
      tabIndex={0}
      role="button"
      aria-pressed={balik}
      aria-label={label}
      onClick={(e) => { if ((e.target as Element).closest('a, button')) return; setBalik((b) => !b); }}
      onKeyDown={tekan}
    >
      <div className="tk-flip-inner">{depan}{belakang}</div>
      {sorot ? <span className="tk-card-spot" aria-hidden="true" /> : null}
    </Tag>
  );
}
