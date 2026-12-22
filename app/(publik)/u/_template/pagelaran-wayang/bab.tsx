import type { ReactNode } from 'react';

/* Satu bab sesudah pagelaran: pinggiran kober di atas, judul Grenze, lalu isi.
   Varian warna: polos (gelap), padang (kelir terang), bata (merah bata). */

type Props = {
  id: string;
  judul: string;
  pengantar?: ReactNode;
  varian?: 'polos' | 'padang' | 'bata';
  kelas?: string;
  children?: ReactNode;
};

export default function Bab({ id, judul, pengantar, varian = 'polos', kelas = '', children }: Props) {
  return (
    <section className={`pw-bab pw-${varian} ${kelas}`.trim()} id={`pw-hal-${id}`} aria-labelledby={`pw-j-${id}`}>
      <svg className="pw-pinggir" aria-hidden="true"><rect width="100%" height="34" fill="url(#pw-kb)" /></svg>
      <div>
        <h2 id={`pw-j-${id}`}>{judul}</h2>
        {pengantar ? <p className="pw-pengantar">{pengantar}</p> : null}
        {children}
      </div>
    </section>
  );
}
