import { desis, dentum } from '../popup-jawa/bunyi';

/* Efek bunyi khas toko bunga, memakai mesin Web Audio milik Pop-up Jawa (konteks dan tombol bisu
   `efek.aktif` ikut sama). Hanya berbunyi setelah siapkanBunyi() dipanggil dari ketukan tamu. */

/** Dua katupan gunting. */
export function suaraGunting(): void {
  desis(0.07, 5200, 0.32, 'highpass', 0.6);
  setTimeout(() => { desis(0.05, 6800, 0.38, 'highpass', 0.6); dentum(900, 0.05, 0.08); }, 150);
}

/** Pita ditarik kencang. */
export function suaraPita(): void {
  desis(0.35, 3400, 0.2);
  setTimeout(() => desis(0.16, 5200, 0.16), 260);
}
