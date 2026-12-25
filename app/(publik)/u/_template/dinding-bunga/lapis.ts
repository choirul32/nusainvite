import { antre, kerapatan, napas } from '../laris/antre';
import type { Kode } from './motif';
import { isiMotif, lukisSisa, medan, muat, ubin, type Lubang, type Medan } from './sobek';

/* Tiga lapis kertas dinding di pembuka dan sampul, dari yang paling luar. */
export const LAPIS: Kode[] = ['sepatu', 'kenanga', 'peoni'];

/** Tinggi papan nama di sampul; sama dengan --papan di sampul.css. */
function papanNama(el: HTMLElement): number {
  const v = parseFloat(getComputedStyle(el).getPropertyValue('--papan-px'));
  return Number.isFinite(v) ? v : el.clientHeight * 0.25;
}
function lubang(w: number, h: number, papan: number): Lubang[] {
  const datar = h < 520 && w > h;
  const f = Math.max(0.85, Math.min(1.9, w / 420));
  const sisi = w < 700 ? 12 : Math.max(14, (w - Math.max(560, h * 0.94)) / 2);
  const naik = Math.max(0.42, Math.min(1.15, h / 844));
  return [
    { kiri: sisi, kanan: sisi + 6 * f, atas: 30 * naik, bawah: papan + 4, benih: 11, kasar: f },
    { kiri: sisi + 25 * f, kanan: sisi + 21 * f, atas: (datar ? 48 : 88) * naik, bawah: papan + 22 * naik, benih: 23, kasar: 0.9 * f },
    { kiri: sisi + 40 * f, kanan: sisi + 47 * f, atas: (datar ? 62 : 136) * naik, bawah: papan + 42 * naik, benih: 37, kasar: 0.8 * f },
  ];
}

export type Dinding = { w: number; h: number; D: number; medan: Medan[]; /** Sisa sobekan tiap lapis. */ sisa: HTMLCanvasElement[]; gambar: HTMLImageElement[] };
let simpan: { kunci: string; isi: Promise<Dinding> } | null = null;

/** Hitung dan lukis ketiga sisa sobekan; pembuka dan sampul memakai hasil yang sama. */
export function siapkanDinding(el: HTMLElement): Promise<Dinding> {
  const [w, h, papan, D] = [el.clientWidth, el.clientHeight, Math.round(papanNama(el)), kerapatan()];
  const kunci = `${w}x${h}x${papan}x${D}`;
  if (simpan?.kunci !== kunci) {
    simpan = {
      kunci,
      isi: (async () => {
        const gambar = await Promise.all(LAPIS.map((k) => muat(ubin(k))));
        const [m, sisa]: [Medan[], HTMLCanvasElement[]] = [[], []];
        const l = lubang(w, h, papan);
        for (let i = 0; i < 3; i++) {
          await napas();
          m.push(medan(w, h, l[i]));
          await napas();
          const k = document.createElement('canvas');
          k.width = Math.round(w * D); k.height = Math.round(h * D);
          const c = k.getContext('2d');
          if (c) { c.scale(D, D); for (const f of lukisSisa(c, () => m[i], LAPIS[i], gambar[i], D)) { await napas(); f(); } }
          sisa.push(k);
        }
        return { w, h, D, medan: m, sisa, gambar };
      })(),
    };
    const ini = simpan;
    ini.isi.catch(() => { if (simpan === ini) simpan = null; });
  }
  return simpan.isi;
}

/** Keadaan dinding saat lapis ke-`k` sedang dikelupas: lapis di bawahnya masih utuh, yang di atasnya tinggal sisa. */
export function lukisDinding(el: HTMLCanvasElement, d: Dinding, k: number) {
  if (el.width !== Math.round(d.w * d.D) || el.height !== Math.round(d.h * d.D)) { el.width = Math.round(d.w * d.D); el.height = Math.round(d.h * d.D); }
  const c = el.getContext('2d');
  if (!c) return;
  c.setTransform(d.D, 0, 0, d.D, 0, 0); c.clearRect(0, 0, d.w, d.h);
  if (k < 2) isiMotif(c, LAPIS[k + 1], d.gambar[k + 1], d.w, d.h);
  for (let i = Math.min(k, 2); i >= 0; i--) c.drawImage(d.sisa[i], 0, 0, d.w, d.h);
}
export { antre };
