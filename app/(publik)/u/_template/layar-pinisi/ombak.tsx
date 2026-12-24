import { OMBAK } from './aset';

/** Selapis ombak bunga yang mengalir. Gambarnya dipasang bolak-balik (asli, cermin) supaya sambungannya mulus. */
export default function Ombak({ n, kelas = '' }: { n: 1 | 2 | 3; kelas?: string }) {
  const o = OMBAK[n - 1];
  return (
    <div className={`pn-ombak pn-ombak-${n} ${kelas}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="pn-alun"><i>{[0, 1, 2, 3].map((k) => <img key={k} src={o.src} alt="" width={o.w} height={o.h} draggable={false} />)}</i></div>
    </div>
  );
}
