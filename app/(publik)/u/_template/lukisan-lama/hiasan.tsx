/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { KUPU, MEKAR, type NamaKupu, type NamaMekar } from './aset';

type Gaya = CSSProperties & Record<`--${string}`, string>;
/** Kupu-kupu yang datang terbang lalu hinggap. */
export function Kupu({ jenis, gaya }: { jenis: NamaKupu; gaya?: Gaya }) {
  const g = KUPU[jenis];
  return <span className="ll-kupu" aria-hidden="true" style={{ '--rasio': `${g.w} / ${g.h}`, ...gaya } as CSSProperties}>{[0, 1].map((k) => <i key={k}><img src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} /></i>)}</span>;
}

/** Tangkai yang membuka dari kuncup sampai mekar begitu `buka`. */
export function Mekar({ bunga, buka, gaya }: { bunga: NamaMekar; buka: boolean; gaya?: Gaya }) {
  return <span className={`ll-mekar${buka ? ' ll-buka' : ''}`} aria-hidden="true" style={gaya}>{MEKAR[bunga].map((g) => <img key={g.src} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} />)}</span>;
}
