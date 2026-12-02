'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/* Pemindai QR memakai BarcodeDetector bawaan Chrome Android (Mini App).
   Kalau tidak tersedia, petugas tetap bisa memakai pencarian nama manual. */
export default function ScanQR({ sessionId }: { sessionId: string }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const selesai = useRef(false);
  const [status, setStatus] = useState<'idle' | 'nyala' | 'proses' | 'hasil'>('idle');
  const [pesan, setPesan] = useState('');
  const [dukung, setDukung] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Cek dukungan setelah mount (async) supaya render server dan klien tidak berbeda.
    const id = setTimeout(() => setDukung(typeof window !== 'undefined' && 'BarcodeDetector' in window), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => () => {
    const v = video.current;
    const s = v?.srcObject as MediaStream | null;
    s?.getTracks().forEach((t) => t.stop());
  }, []);

  async function mulai() {
    if (!dukung || !sessionId) return;
    selesai.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (video.current) {
        video.current.srcObject = stream;
        await video.current.play();
      }
      setStatus('nyala');
      const detektor = new (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> } }).BarcodeDetector({ formats: ['qr_code'] });
      const loop = async () => {
        if (!video.current || selesai.current) return;
        const hasil = await detektor.detect(video.current).catch(() => []);
        if (hasil.length) {
          selesai.current = true;
          stream.getTracks().forEach((t) => t.stop());
          setStatus('proses');
          const r = await fetch('/api/checkin', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId, qrToken: hasil[0].rawValue }),
          }).then((x) => x.json());
          setPesan(r.ok ? `${r.nama} — ${r.hasil === 'baru' ? 'berhasil check-in' : 'sudah check-in'}` : r.alasan);
          setStatus('hasil');
          router.refresh();
          return;
        }
        requestAnimationFrame(loop);
      };
      requestAnimationFrame(loop);
    } catch {
      setPesan('Kamera tidak bisa dibuka. Pakai pencarian nama di bawah.');
      setStatus('hasil');
    }
  }

  return (
    <div>
      <div className="nx-card-title" style={{ marginBottom: 8 }}>
        <span>Pindai boarding pass</span>
        <span className="nx-card-note">kamera belakang</span>
      </div>

      {!dukung && (
        <p className="nx-field-help" style={{ marginBottom: 8 }}>
          Browser ini tidak punya pemindai QR bawaan. Pakai pencarian nama manual di bawah.
        </p>
      )}

      <video
        ref={video}
        playsInline
        muted
        style={{
          width: '100%', borderRadius: 12, background: '#14233B', aspectRatio: '4 / 3', objectFit: 'cover',
          display: status === 'nyala' ? 'block' : 'none',
        }}
      />

      {status !== 'nyala' && (
        <button
          type="button"
          onClick={mulai}
          disabled={!dukung || !sessionId}
          className="nx-btn nx-btn-amber nx-btn-block"
          style={{ padding: '13px 0', opacity: dukung && sessionId ? 1 : 0.5 }}
        >
          {status === 'idle' ? 'Nyalakan kamera' : status === 'proses' ? 'Memeriksa…' : 'Pindai lagi'}
        </button>
      )}

      {pesan && (
        <div role="status" aria-live="polite" className={`nx-msg ${pesan.includes('berhasil') ? 'nx-msg-ok' : 'nx-msg-err'}`} style={{ marginBottom: 0 }}>
          {pesan}
        </div>
      )}
    </div>
  );
}
