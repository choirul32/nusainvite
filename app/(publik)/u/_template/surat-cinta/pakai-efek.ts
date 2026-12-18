import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react';
import { useSurat } from './konteks';

/* Pengamat gulir bersama: bagian baru bergerak setelah amplop dibuka. Penanda muncul/diam
   dipasang sebagai atribut data-* (bukan kelas) supaya render ulang React tidak menghapusnya. */

export function kurangiGerak(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** setTimeout yang langsung jalan bila tamu meminta gerak dikurangi. */
export function tunda(ms: number, fn: () => void): ReturnType<typeof setTimeout> {
  return setTimeout(fn, kurangiGerak() ? 0 : ms);
}

type Opsi = { terus?: boolean; ambang?: number };

/** Memanggil fn(true) saat elemen masuk layar (sekali), atau tiap berubah bila `terus`. Aktif sesudah amplop dibuka. */
export function usePantau(ref: RefObject<Element | null>, fn: (terlihat: boolean) => void, { terus = false, ambang = 0.35 }: Opsi = {}) {
  const { terbuka } = useSurat();
  const terbaru = useRef(fn);
  useEffect(() => { terbaru.current = fn; });
  useEffect(() => {
    const el = ref.current;
    if (!terbuka || !el) return;
    if (typeof IntersectionObserver === 'undefined') { terbaru.current(true); return; }
    const io = new IntersectionObserver((daftar) => {
      for (const e of daftar) {
        if (terus) terbaru.current(e.isIntersecting);
        else if (e.isIntersecting) { io.disconnect(); terbaru.current(true); }
      }
    }, { threshold: ambang });
    io.observe(el);
    return () => io.disconnect();
  }, [terbuka, ref, terus, ambang]);
}

/** Kertas, anak "muncul", dan judul ditandai data-tampak saat masuk layar (setelah amplop dibuka). */
export function useReveal(akar: RefObject<HTMLElement | null>, terbuka: boolean) {
  useEffect(() => {
    const root = akar.current;
    if (!root || !terbuka) return;
    const daftar = [...root.querySelectorAll<HTMLElement>('.sc-kertas, .sc-muncul, .sc-kepala')];
    if (typeof IntersectionObserver === 'undefined' || kurangiGerak()) {
      daftar.forEach((e) => e.setAttribute('data-tampak', ''));
      return;
    }
    const io = new IntersectionObserver((es) => {
      for (const e of es) if (e.isIntersecting) { e.target.setAttribute('data-tampak', ''); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    daftar.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [akar, terbuka]);
}

/** Kertas di luar layar: animasi berulang dijeda (data-diam), lanjut saat kembali ke layar. */
export function useDiam(akar: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = akar.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => {
      for (const e of es) {
        if (e.isIntersecting) e.target.removeAttribute('data-diam');
        else e.target.setAttribute('data-diam', '');
      }
    }, { rootMargin: '200px 0px' });
    root.querySelectorAll('.sc-kertas').forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [akar]);
}

/** Cocok dengan media query (hidrasi-aman: server dianggap tidak cocok). */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (ubah) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', ubah);
      return () => m.removeEventListener('change', ubah);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
