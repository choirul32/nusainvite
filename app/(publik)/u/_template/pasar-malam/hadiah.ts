import { useSyncExternalStore } from 'react';

/* Boneka yang dimenangkan tamu. Hanya hidup selama halaman terbuka; tidak disimpan di mana pun. */
let menang: number | null = null;
const dengar = new Set<() => void>();
export const pilihHadiah = (i: number) => { menang = i; dengar.forEach((f) => f()); };
const daftar = (f: () => void) => { dengar.add(f); return () => { dengar.delete(f); }; };
export const useHadiah = () => useSyncExternalStore(daftar, () => menang, () => null);
