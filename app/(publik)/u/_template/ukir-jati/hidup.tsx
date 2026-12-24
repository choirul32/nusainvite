'use client';

import KetukTumbuh from '../taman/ketuk';
import { BINTANG, DAUN, PERADA } from './aset';
import { ketuk } from './bunyi';

const SEMUA = [BINTANG.src, DAUN.src, BINTANG.src];
/** Tempat kosong yang diketuk menumbuhkan bunga ukir. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={DAUN.src} kelopak={PERADA.src} bunyi={ketuk} />;
