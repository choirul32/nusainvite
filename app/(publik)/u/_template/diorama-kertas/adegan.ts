import type { KunciAdegan } from './data.ts';
import { awan, ayun, berbayang, bingkai, bukit, burung, gantung, mentari, semak, svg, type Palet, type Pohon } from './kertas.ts';
import type { JenisLapis } from './kamera.ts';

/* Palet dan susunan lapisan tiap adegan lorong. Tiap adegan: langit, dua bukit, gerbang dalam, isi,
   gerbang depan, semak, lalu kabut yang menyamarkan adegan di belakangnya. */

type Warna = Palet & { depan: string; jahit: string; tengah: string; bukitA: string; bukitB: string; fase: number; pohon?: Pohon; langit: string; /** Awan atau burung yang melayang pelan. */ melayang: string };

const RIMBA: Pohon = ['#6c8266', '#7d5c45'];

const WARNA: Record<KunciAdegan, Warna> = {
  sampul: {
    depan: '#ead8bd', jahit: '#c9a77f', tengah: '#c4cfba', bukitA: '#b7c4ab', bukitB: '#8fa089',
    daun: '#7b9175', daunTua: '#5f7259', bunga: '#c9765a', fase: 0, pohon: RIMBA,
    langit: mentari(292, 150, 44, '#f6dcae'), melayang: awan(120, 170, 0.9) + awan(330, 235, 0.6),
  },
  ayat: {
    depan: '#cbd5c1', jahit: '#93a390', tengah: '#ead2b4', bukitA: '#dcc19d', bukitB: '#bf9a74',
    daun: '#8a9b80', daunTua: '#6d7f6a', bunga: '#e0a487', fase: 1,
    langit: '', melayang: awan(110, 210, 1.3) + awan(300, 150, 1) + awan(250, 300, 0.8),
  },
  mempelai: {
    depan: '#efd6c6', jahit: '#d29c86', tengah: '#d6dfd2', bukitA: '#adbba2', bukitB: '#7f9479',
    daun: '#7d917a', daunTua: '#5f7259', bunga: '#b85f45', fase: 2, pohon: ['#5f7259', '#7d5c45'],
    langit: mentari(290, 150, 40, '#f6dcae'), melayang: burung(130, 170, 1.4) + burung(165, 150, 1) + burung(100, 140, 0.8),
  },
  tanggal: {
    depan: '#e3cfb4', jahit: '#b58642', tengah: '#f1ddc4', bukitA: '#cba982', bukitB: '#a86d50',
    daun: '#7d8f7a', daunTua: '#56684f', bunga: '#b58642', fase: 3,
    langit: mentari(200, 160, 66, '#f5d7a4'), melayang: awan(80, 215, 0.9) + awan(325, 180, 0.8),
  },
};

/** Jarak antaradegan di sumbu z (px). */
export const JARAK = 1100;

export type LapisAdegan = { id: string; adegan: number; kunci: KunciAdegan; z: number; jenis: JenisLapis; html: string };

function lapisan(k: KunciAdegan): [number, JenisLapis, string][] {
  const w = WARNA[k];
  return [
    [-650, 'kertas', (w.langit ? svg(w.langit) : '') + ayun(w.melayang, 'dk-melayang')],
    [-420, 'kertas', svg(berbayang((o) => bukit(o ?? w.bukitB, 720, 70, 105, w.fase * 1.3, o ? null : w.pohon)))],
    [-300, 'kertas', svg(berbayang((o) => bukit(o ?? w.bukitA, 770, 55, 125, w.fase * 2.2 + 1)))],
    [-170, 'kertas', svg(bingkai(w.tengah, 272, 178, 8, null)) + gantung(w)],
    [-60, 'isi', ''],
    [0, 'kertas', svg(bingkai(w.depan, 304, 140, 13, w.jahit))],
    [90, 'semak', semak(w)],
    [150, 'kabut', ''],
  ];
}

/** Disusun dari yang terjauh supaya urutan gambar benar walau browser gagal mengurutkan kedalaman. */
export function susunLapisan(adegan: KunciAdegan[]): LapisAdegan[] {
  return adegan.map((kunci, i) => lapisan(kunci).map(([ofs, jenis, html]) => (
    { id: `${kunci}${ofs}`, adegan: i, kunci, z: ofs - i * JARAK, jenis, html }
  ))).reverse().flat();
}
