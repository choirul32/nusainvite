/* Preferensi gerak dan getar, dipakai banyak bagian. Hanya dipanggil di klien (efek/handler). */

export function kurangiGerak(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Pengali durasi jeda animasi: nyaris 0 bila tamu meminta gerak dikurangi. */
export function skalaWaktu(): number {
  return kurangiGerak() ? 0.1 : 1;
}

export function getar(pola: number | number[]): void {
  if (kurangiGerak()) return;
  try { navigator.vibrate?.(pola); } catch { /* perangkat tanpa getar */ }
}
