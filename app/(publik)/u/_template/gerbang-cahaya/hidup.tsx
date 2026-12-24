'use client';

import KetukTumbuh from '../taman/ketuk';
import { BUNGA, DAUN, KELOPAK } from './aset';
import { suara } from './bunyi';

const SEMUA = BUNGA.slice(0, 5).map((b) => b.src);
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={DAUN.src} kelopak={KELOPAK.src} bunyi={suara.tumbuh} />;
