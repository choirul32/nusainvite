import type { ReactNode } from 'react';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';

/* Registry template: kode di database (`projects.template_kode` / `templates.kode`)
   dipetakan ke komponen. Menambah template = menambah komponen + satu entri di sini,
   lalu mendaftarkan barisnya di tabel `templates` (dilakukan di fase 2.3 bersamaan
   dengan komponennya, supaya bot tidak menjual template yang belum bisa dirender). */

export type KomponenTemplate = (props: UndanganProps) => ReactNode;

export type EntriTemplate = {
  kode: string;
  nama: string;
  Komponen: KomponenTemplate;
};

/** Template bawaan bila kode tidak dikenal atau kosong. */
export const TEMPLATE_BAWAAN = 'boarding-pass';

const daftar: EntriTemplate[] = [];
const peta = new Map<string, EntriTemplate>();

/* Kode lama yang masih dipakai undangan terbit. `biru` sekarang memakai komponen
   `boarding-pass`, jadi baris template lamanya boleh dipensiunkan tanpa memutus
   tautan yang sudah beredar. */
const ALIAS: Record<string, string> = { biru: 'boarding-pass' };

function cari(kode: string): EntriTemplate | null {
  const langsung = peta.get(kode);
  if (langsung) return langsung;
  const kanonik = ALIAS[kode];
  return kanonik ? peta.get(kanonik) ?? null : null;
}

/** Didaftarkan oleh berkas template di fase 2.2/2.3. Idempoten untuk hot reload. */
export function daftarkanTemplate(entri: EntriTemplate): void {
  peta.set(entri.kode, entri);
  const i = daftar.findIndex((t) => t.kode === entri.kode);
  if (i >= 0) daftar[i] = entri;
  else daftar.push(entri);
  daftar.sort((a, b) => a.kode.localeCompare(b.kode));
}

export function templateUntuk(kode: string | null | undefined): EntriTemplate | null {
  const diminta = String(kode || TEMPLATE_BAWAAN);
  return cari(diminta) ?? cari(TEMPLATE_BAWAAN) ?? null;
}

export function daftarTerdaftar(): EntriTemplate[] {
  return [...daftar];
}

export function templateTersedia(kode: string | null | undefined): boolean {
  const k = String(kode || '');
  return k !== '' && cari(k) !== null;
}
