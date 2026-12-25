'use client';

import Tokoh from '../laris/tokoh';
import { sembur } from '../laris/sembur';
import { getar } from '../popup-jawa/gerak';
import { HEWAN, SEMBUR, type KodeHewan } from './aset';
import { sapa } from './bunyi';

/** Hewan tenun. Diketuk, ia menoleh, melompat, dan bunga kecil berhamburan. */
export default function Hewan({ siapa, kelas = '' }: { siapa: KodeHewan; kelas?: string }) {
  const h = HEWAN[siapa];
  return <Tokoh g={h.g} nama={h.nama} kelas={`pb-hewan pb-h-${siapa} ${kelas}`} bunyi={() => { sapa(siapa); getar(10); }} saat={(el) => sembur(el, SEMBUR, { x: 50, y: 30, n: 8, jauh: 74 })} />;
}
