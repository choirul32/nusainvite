'use client';

import { sembur } from '../laris/sembur';
import Tokoh from '../laris/tokoh';
import KetukTumbuh from '../taman/ketuk';
import { ANJING, AYAM, BUNGA, DAUN, EUKALIPTUS, SEMBUR } from './aset';
import { gonggong, kotek, suara } from './bunyi';

const SEMUA = BUNGA.map((b) => b.src);
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={EUKALIPTUS.src} kelopak={DAUN.src} bunyi={suara.tumbuh} />;
export const Ayam = ({ kelas = '' }: { kelas?: string }) => <Tokoh g={AYAM} nama="ayam kampung" kelas={`kb-ayam ${kelas}`} bunyi={kotek} saat={(el) => sembur(el, SEMBUR, { y: 60, n: 7, jauh: 70 })} />;
export const Anjing = ({ kelas = '' }: { kelas?: string }) => <Tokoh g={ANJING} nama="anjing kebun" kelas={`kb-anjing ${kelas}`} bunyi={gonggong} saat={(el) => sembur(el, SEMBUR, { y: 20, n: 9, jauh: 90 })} />;
