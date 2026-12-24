'use client';

import { sembur } from '../laris/sembur';
import Tokoh from '../laris/tokoh';
import KetukTumbuh from '../taman/ketuk';
import { BINTANG, BUNGA, RANTING, RUBAH, SEMBUR } from './aset';
import { dengking, denting } from './bunyi';

const SEMUA = BUNGA.map((b) => b.src);
const bunyi = (i: number) => denting(i % 6);
/** Langit yang diketuk menumbuhkan bunga bintang. */
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={RANTING.src} kelopak={BINTANG.src} bunyi={bunyi} />;
export const Rubah = () => <Tokoh g={RUBAH} nama="rubah bintang" kelas="rk-rubah" bunyi={dengking} saat={(el) => sembur(el, SEMBUR, { x: 30, y: 20, n: 9, jauh: 90 })} />;
