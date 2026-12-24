/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { KELOPAK, KUNCUP, WIJAYA } from './aset';

const LIDAH = Array.from({ length: 22 }, (_, i) => i);

/** Wijayakusuma yang membuka menurut --mekar (0 kuncup, 1 mekar penuh). */
export default function Mekar({ kelas = '' }: { kelas?: string }) {
  return (
    <span className={`tw-mekar ${kelas}`} aria-hidden="true">
      <i className="tw-sinar" />
      {LIDAH.map((n) => <i key={n} className="tw-lidah" style={{ '--n': n, '--luar': n % 2 } as CSSProperties}><img src={KELOPAK.src} alt="" draggable={false} /></i>)}
      <img className="tw-inti" src={WIJAYA.src} alt="" draggable={false} />
      <img className="tw-kuncup" src={KUNCUP.src} alt="" draggable={false} />
    </span>
  );
}
