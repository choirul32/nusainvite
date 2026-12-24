'use client';

import KadoDasar from '../adat/kado';
import type { DataKado } from '../popup-jawa/tipe';
import { tik } from './bunyi';
import { Kertas } from './panel';

export default function Kado({ d }: { d: DataKado }) {
  return <Kertas benih={41} isi={['liku', 'jalur', 'segi']} kelas="tk-formulir"><KadoDasar d={d} saatSalin={() => tik(4)} /></Kertas>;
}
