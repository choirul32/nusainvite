import { Marmer, type Setelan } from './marmer';

/* Percetakan: satu konteks WebGL mencetak semua lembar marmer di halaman, satu lembar per bingkai, lalu
   hasilnya disalin ke kanvas biasa. Konteksnya dilepas setelah menganggur. */
type Kerja = { ke: HTMLCanvasElement; w: number; h: number; isi: Setelan; usai: (ada: boolean) => void };
const antre: Kerja[] = [];
let mesin: Marmer | null = null;
let gagal = false;
let bingkai = 0;
let tutup: ReturnType<typeof setTimeout> | undefined;
/** Lembar yang sangat panjang dicetak lebih renggang supaya hemat memori. */
const LUAS = 1_500_000;

function kerjakan() {
  bingkai = 0;
  const k = antre.shift();
  if (!k) return;
  try {
    if (gagal) throw new Error('tanpa WebGL');
    mesin ??= new Marmer(document.createElement('canvas'));
    const titik = Math.min(1.5, window.devicePixelRatio || 1, Math.sqrt(LUAS / (k.w * k.h)));
    mesin.ukuran(k.w, k.h, titik);
    mesin.gambar(k.isi);
    k.ke.width = mesin.el.width; k.ke.height = mesin.el.height;
    k.ke.getContext('2d')?.drawImage(mesin.el, 0, 0);
    k.usai(true);
  } catch { gagal = true; mesin = null; k.usai(false); }
  if (antre.length) bingkai = requestAnimationFrame(kerjakan);
  clearTimeout(tutup);
  tutup = setTimeout(() => { mesin?.lepas(); mesin = null; }, 6000);
}

/** Cetak `isi` ke kanvas `ke` seukuran w x h piksel CSS. Mengembalikan pembatal. */
export function cetak(ke: HTMLCanvasElement, w: number, h: number, isi: Setelan, usai: (ada: boolean) => void): () => void {
  const k: Kerja = { ke, w, h, isi, usai };
  antre.push(k);
  if (!bingkai) bingkai = requestAnimationFrame(kerjakan);
  return () => { const i = antre.indexOf(k); if (i >= 0) antre.splice(i, 1); };
}
