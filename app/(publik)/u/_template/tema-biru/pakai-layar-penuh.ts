import { useCallback, useEffect, useState } from 'react';

/* Mode mendatar: layar penuh + kunci orientasi. */
export function useLayarPenuh() {
  const [mendatar, setMendatar] = useState(false);
  const [potret, setPotret] = useState(true);
  const [pesanMode, setPesanMode] = useState('');
  /* Dua langkah pintu masuk: minta layar penuh dulu, baru tombol buka.
     `penuhDitolak` baru bernilai true setelah peramban menolak/tidak mendukung
     layar penuh — saat itu tombol buka langsung ditampilkan. */
  const [penuhDitolak, setPenuhDitolak] = useState(false);

  useEffect(() => {
    if (!pesanMode) return;
    const t = setTimeout(() => setPesanMode(''), 7000);
    return () => clearTimeout(t);
  }, [pesanMode]);

  useEffect(() => {
    const sinkron = () => setPotret(window.innerHeight >= window.innerWidth);
    sinkron();
    window.addEventListener('resize', sinkron);
    window.addEventListener('orientationchange', sinkron);
    return () => {
      window.removeEventListener('resize', sinkron);
      window.removeEventListener('orientationchange', sinkron);
    };
  }, []);

  /* Minta layar penuh + kunci orientasi. TIDAK membuka undangan — itu tugas
     tombol terpisah, supaya menekan "Layar penuh" tidak melempar tamu ke halaman 1. */
  const mintaPenuh = useCallback(async () => {
    const el = document.documentElement as HTMLElement & { requestFullscreen?: () => Promise<void> };
    /* Peramban tanpa API layar penuh (mis. iOS Safari): langsung tampilkan tombol buka. */
    if (!el.requestFullscreen) {
      setPenuhDitolak(true);
      return;
    }
    try {
      if (!document.fullscreenElement) await el.requestFullscreen();
      const o = window.screen?.orientation as (ScreenOrientation & { lock?: (n: string) => Promise<void> }) | undefined;
      if (o?.lock) await o.lock('landscape');
      setPesanMode('');
    } catch {
      /* Ditolak: jangan kunci tamu di pintu masuk — tombol buka tetap tampil. */
      if (!document.fullscreenElement) setPenuhDitolak(true);
      else if (window.innerHeight >= window.innerWidth) {
        /* Layar penuh berhasil, tetapi kunci orientasi ditolak (mis. peramban desktop).
           Beri jalan keluar: putar manual atau lanjut tegak. */
        setPenuhDitolak(true);
        setPesanMode('Putar HP-mu mendatar, atau lanjut tegak saja.');
      }
    }
  }, []);

  const keluarMendatar = useCallback(async () => {
    try {
      const o = window.screen?.orientation as (ScreenOrientation & { unlock?: () => void }) | undefined;
      o?.unlock?.();
      if (document.fullscreenElement) await document.exitFullscreen();
    } catch {
      /* diabaikan: keluar layar penuh tidak selalu diizinkan */
    }
    setMendatar(false);
  }, []);

  useEffect(() => {
    const sinkron = () => setMendatar(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sinkron);
    return () => document.removeEventListener('fullscreenchange', sinkron);
  }, []);

  return { mendatar, potret, pesanMode, penuhDitolak, mintaPenuh, keluarMendatar };
}
