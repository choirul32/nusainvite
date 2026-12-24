'use client';

import KetukTumbuh from '../taman/ketuk';
import { BUNGA, DAUN, KELOPAK } from './aset';
import { suara } from './bunyi';

/** Tempat kosong yang diketuk menumbuhkan bunga dari kertas dinding. */
export const Ketuk = () => <KetukTumbuh bunga={BUNGA} daun={DAUN.src} kelopak={KELOPAK.src} bunyi={suara.tumbuh} />;
