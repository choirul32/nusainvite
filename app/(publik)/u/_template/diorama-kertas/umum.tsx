import type { ReactNode } from 'react';
import type { InfoBab } from './data';

/* Potongan yang dipakai banyak bagian: ikon garis, tepi sobekan kertas, dan pembungkus bab. */

const IKON = {
  kalender: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  jam: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  naik: <path d="M6 15l6-6 6 6" />,
  musik: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="2.5" /><path d="M12 3a9 9 0 0 1 9 9" opacity=".5" /></>,
};

export function Ikon({ id }: { id: keyof typeof IKON }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{IKON[id]}</svg>
  );
}

const TEPI = {
  alt: 'M0 22V12Q25 2 50 10T100 9T150 11T200 8T250 11T300 9T350 10T400 7V22Z',
  biasa: 'M0 22V9Q30 15 60 9T120 10T180 8T240 11T300 8T360 11T400 9V22Z',
};

type Props = { info: InfoBab; label: string; judul: string; pengantar?: ReactNode; children: ReactNode };

export function Bab({ info, label, judul, pengantar, children }: Props) {
  const id = `dk-${info.kunci}`;
  return (
    <section className={`dk-bagian${info.alt ? ' dk-alt' : ''}`} id={id} aria-labelledby={`${id}-judul`}>
      {info.no === 'I' ? null : (
        <svg className="dk-tepi" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d={info.alt ? TEPI.alt : TEPI.biasa} /></svg>
      )}
      <div className="dk-bagian-kepala">
        <p className="dk-kecil">Bab {info.no} · {label}</p>
        <h2 id={`${id}-judul`}>{judul}</h2>
        {pengantar ? <p>{pengantar}</p> : null}
      </div>
      {children}
    </section>
  );
}
