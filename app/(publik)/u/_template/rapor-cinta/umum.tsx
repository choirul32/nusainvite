import type { ReactNode } from 'react';

/* Pembungkus satu halaman buku tulis. Kelas rc-terlihat ditambahkan Kerangka saat halaman muncul. */

type Props = { id: string; label: string; judul?: ReactNode; papan?: boolean; children: ReactNode };

export function Halaman({ id, label, judul, papan, children }: Props) {
  return (
    <section className={`${papan ? 'rc-papan' : 'rc-halaman'} rc-muncul`} id={`rc-${id}`} aria-label={label}>
      <span className="rc-label">{label}</span>
      {judul ? <h2>{judul}</h2> : null}
      {children}
    </section>
  );
}

/** Kata yang diberi stabilo kuning di judul. */
export function Stabilo({ children }: { children: ReactNode }) {
  return <span className="rc-stabilo">{children}</span>;
}
