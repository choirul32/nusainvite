import type { CSSProperties } from 'react';

/* Rumpun bunga: beberapa gambar kecil yang masing-masing tumbuh dari pangkalnya lalu berayun dengan
   irama sendiri. Lebih hidup dan lebih ringan daripada satu gambar bunga utuh. */

export type Gambar = { src: string; w: number; h: number };
export type Helai = {
  g: Gambar;
  /** Letak pangkal dalam persen kotak rumpun. */
  x: number; y: number;
  /** Tinggi dalam persen lebar kotak rumpun. */
  t: number;
  /** Sudut diam (derajat). */
  r?: number;
  cermin?: boolean;
  /** Lebar ayunan (derajat). */
  ayun?: number;
  /** Titik pangkal gambar; bawaan tengah bawah. */
  poros?: string;
};

type Props = { helai: Helai[]; kelas?: string; /** Jeda tumbuh antar helai (ms). */ jeda?: number; mulai?: number };

export default function Rumpun({ helai, kelas = '', jeda = 90, mulai = 0 }: Props) {
  return (
    <div className={`ad-rumpun ${kelas}`} aria-hidden="true">
      {helai.map((h, i) => (
        <i
          key={i}
          style={{
            '--x': `${h.x}%`, '--y': `${h.y}%`, '--t': h.t, '--rasio': h.g.w / h.g.h, '--r': `${h.r ?? 0}deg`, '--c': h.cermin ? -1 : 1,
            '--poros': h.poros ?? '50% 100%', '--ayun': `${h.ayun ?? 2.4}deg`, '--lama': `${3.4 + ((i * 37) % 23) / 10}s`,
            '--fase': `${-((i * 53) % 40) / 10}s`, '--tunda': `${mulai + i * jeda}ms`,
          } as CSSProperties}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <b><img src={h.g.src} alt="" width={h.g.w} height={h.g.h} loading="lazy" draggable={false} /></b>
        </i>
      ))}
    </div>
  );
}
