import { desis, dentum } from '../popup-jawa/bunyi';

/* Efek bunyi Prosesi Jawa di atas mesin Web Audio Pop-up Jawa (ikut tombol bisu `efek.aktif`). */

/** Daun janur bergesekan saat disibak. */
export function suaraJanur(): void {
  desis(0.5, 3200, 0.22);
  setTimeout(() => desis(0.45, 4600, 0.18), 180);
}

/** Gulungan sirih beradu. */
export function suaraGantal(): void {
  dentum(320, 0.09, 0.3);
  desis(0.12, 2400, 0.18);
}

/** Kreweng jatuh ke gentong, lalu dawet dituang. */
export function suaraKreweng(): void {
  dentum(1150, 0.12, 0.28);
  setTimeout(() => dentum(780, 0.16, 0.2), 110);
  setTimeout(() => desis(0.55, 900, 0.22, 'lowpass'), 420);
}
