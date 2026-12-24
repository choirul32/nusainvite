'use client';

import type { ReactNode } from 'react';
import type { Helai } from '../adat/rumpun';
import type { DataKado } from '../popup-jawa/tipe';
import KadoMekar from '../taman/kado-mekar';
import KebunTamu from '../taman/kebun-tamu';
import KetukTumbuh from '../taman/ketuk';
import Potret from '../taman/potret';
import { BUNGA, DAUN, JATUH, KELOPAK, KUPU } from './aset';
import { suara } from './bunyi';

/* Bagian bersama seri taman yang diisi bunga dan suara Taman Wijayakusuma. */
const SEMUA = BUNGA.map((b) => b.src);
const WARNA = { batang: '#6480ad', tinta: '#16224d' };
const TERBANG = KUPU.map((b) => b.src);
export const Ketuk = () => <KetukTumbuh bunga={SEMUA} daun={DAUN.src} kelopak={KELOPAK.src} bunyi={suara.tumbuh} />;
export const KebunKita = ({ ajakan }: { ajakan: string }) => <KebunTamu bunga={SEMUA} kupu={TERBANG} warna={WARNA} ajakan={ajakan} bunyi={suara.tumbuh} />;
export const PotretKita = ({ helai, nama, children }: { helai: Helai[]; nama: string; children: ReactNode }) => <Potret helai={helai} butir={JATUH} bunyi={suara.mekar} nama={nama}>{children}</Potret>;
export const Kado = ({ d }: { d: DataKado }) => <KadoMekar d={d} bunga={BUNGA} daun={DAUN} butir={JATUH} bunyi={suara.mekar} />;
