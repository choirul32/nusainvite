import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/* State & aksi RSVP, salin rekening, dan toast. */
export function useRsvp(statusRsvp: string | undefined, pratinjau: boolean, onTersimpan?: (hadir: boolean) => void) {
  const router = useRouter();
  const [kirim, setKirim] = useState(false);
  const [hasilRsvp, setHasilRsvp] = useState<{ ok: boolean; teks: string } | null>(
    statusRsvp ? { ok: statusRsvp === 'ok', teks: statusRsvp === 'ok' ? 'RSVP tersimpan. Terima kasih!' : decodeURIComponent(statusRsvp) } : null,
  );
  const [pesta, setPesta] = useState(0);
  const [tersalin, setTersalin] = useState(false);
  const [toast, setToast] = useState('');

  const kirimRsvp = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim) return;
    const isi = new FormData(e.currentTarget);
    const hadir = [...isi].some(([k, n]) => k.startsWith('status_') && n === 'hadir');
    if (pratinjau) {
      setHasilRsvp({ ok: true, teks: 'Pratinjau: konfirmasi tidak dikirim.' });
      onTersimpan?.(hadir);
      return;
    }
    setKirim(true);
    try {
      const r = await fetch('/api/rsvp', { method: 'POST', body: isi, headers: { 'x-rsvp-json': '1' } });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string };
      if (j.ok) {
        setHasilRsvp({ ok: true, teks: 'RSVP tersimpan. Terima kasih!' });
        setPesta((n) => n + 1);
        navigator.vibrate?.(25);
        router.refresh();
        onTersimpan?.(hadir);
      } else {
        setHasilRsvp({ ok: false, teks: j.galat || 'Gagal menyimpan. Coba lagi.' });
      }
    } catch {
      setHasilRsvp({ ok: false, teks: 'Koneksi bermasalah. Coba lagi.' });
    } finally {
      setKirim(false);
    }
  }, [kirim, router, pratinjau, onTersimpan]);

  const salinRekening = useCallback(async (teks: string) => {
    try {
      await navigator.clipboard.writeText(teks);
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2000);
    } catch {
      setToast('Tidak bisa menyalin otomatis — tekan lama nomornya.');
    }
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  return { kirim, hasilRsvp, kirimRsvp, pesta, tersalin, salinRekening, toast };
}
