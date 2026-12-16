import { useCallback, useEffect, useRef, useState } from 'react';

/* Korsel: halaman aktif, geser jari, ukuran lebar, dan tombol panah. */
export function useGeser(kurangi: boolean) {
  const trek = useRef<HTMLDivElement>(null);
  const [halamanAktif, setHalamanAktif] = useState(0);
  const [geser, setGeser] = useState(0);
  const [menarik, setMenarik] = useState(false);
  const totalRef = useRef(1);
  const lebarRef = useRef(1);
  const [lebar, setLebar] = useState(1);
  const mulaiSentuh = useRef<{ x: number; y: number } | null>(null);
  const arah = useRef<'x' | 'y' | null>(null);

  const keHalaman = useCallback((i: number) => {
    const target = Math.max(0, Math.min(i, totalRef.current - 1));
    setHalamanAktif(target);
    setGeser(0);
  }, []);

  /* Ukur lebar halaman; dipakai untuk ambang geser dan bar progres. */
  useEffect(() => {
    const el = trek.current;
    if (!el) return;
    const ukur = () => {
      lebarRef.current = el.clientWidth || 1;
      setLebar(el.clientWidth || 1);
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* Halaman undangan tidak boleh membuat dokumen ikut tergulir. */
  useEffect(() => {
    const asal = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = asal;
    };
  }, []);

  /* Geser dengan jari: kunci arah dulu supaya gulir tegak di dalam halaman tetap enak. */
  const mulaiGeser = useCallback((e: React.PointerEvent) => {
    if (kurangi) return;
    if ((e.target as HTMLElement).closest('button, a, input, select, textarea, label')) return;
    mulaiSentuh.current = { x: e.clientX, y: e.clientY };
    arah.current = null;
  }, [kurangi]);

  const gerakGeser = useCallback((e: React.PointerEvent) => {
    const m = mulaiSentuh.current;
    if (!m) return;
    const dx = e.clientX - m.x;
    const dy = e.clientY - m.y;
    if (!arah.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      arah.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (arah.current === 'x') {
        setMenarik(true);
        (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
      }
    }
    if (arah.current !== 'x') return;
    const total = totalRef.current;
    const diAwal = halamanAktif === 0 && dx > 0;
    const diAkhir = halamanAktif === total - 1 && dx < 0;
    setGeser(diAwal || diAkhir ? dx * 0.28 : dx);
  }, [halamanAktif]);

  const lepasGeser = useCallback((e: React.PointerEvent) => {
    const m = mulaiSentuh.current;
    const dx = m ? e.clientX - m.x : 0;
    const w = lebarRef.current || 1;
    const horizontal = arah.current === 'x';
    mulaiSentuh.current = null;
    arah.current = null;
    setMenarik(false);
    setGeser(0);
    if (!horizontal) return;
    let target = halamanAktif;
    if (dx < -w * 0.18) target += 1;
    else if (dx > w * 0.18) target -= 1;
    keHalaman(target);
  }, [halamanAktif, keHalaman]);

  useEffect(() => {
    const el = trek.current;
    if (!el) return;
    const tombol = (e: KeyboardEvent) => {
      if (document.querySelector('.tb-lightbox')) return;
      if (e.key === 'ArrowRight') setHalamanAktif((i) => Math.min(i + 1, totalRef.current - 1));
      if (e.key === 'ArrowLeft') setHalamanAktif((i) => Math.max(i - 1, 0));
    };
    el.addEventListener('keydown', tombol);
    return () => el.removeEventListener('keydown', tombol);
  }, []);

  return { trek, halamanAktif, setHalamanAktif, geser, menarik, lebar, totalRef, keHalaman, mulaiGeser, gerakGeser, lepasGeser };
}
