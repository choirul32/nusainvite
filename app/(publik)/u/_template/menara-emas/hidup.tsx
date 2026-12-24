'use client';

import KetukTumbuh from '../taman/ketuk';
import { BUNGA, DAUN, HELAI } from './aset';
import { tak } from './bunyi';

const SEMUA = BUNGA.map((b) => b.src);
/** Tempat kosong yang diketuk menumbuhkan perhiasan kecil. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={DAUN.src} kelopak={HELAI.src} bunyi={tak} />;
