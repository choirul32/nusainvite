'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

/* Pemindai QR memakai BarcodeDetector bawaan Chrome Android (Mini App).
   Kalau tidak tersedia, petugas tetap bisa memakai pencarian nama manual. */
export default function ScanQR({ sessionId }: { sessionId: string }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<'idle' | 'nyala' | 'proses' | 'hasil'>('idle');
  const [pesan, setPesan] = useState('');
  const [dukung, setDukung] = useState(true);
  const router = useRouter();

  useEffect(() => {
    setDukung(typeof window !== 'undefined' && 'BarcodeDetector' in window);
  }, []);

  async function mulai() {
    if (!dukung || !sessionId) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (video.current) {
        video.current.srcObject = stream;
        await video.current.play();
      }
      setStatus('nyala');
      const detektor = new (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> } }).BarcodeDetector({ formats: ['qr_code'] });
      const loop = async () => {
        if (!video.current || status === 'hasil') return;
        const hasil = await detektor.detect(video.current).catch(() => []);
        if (hasil.length) {
          stream.getTracks().forEach((t) => t.stop());
          setStatus('proses');
          const r = await fetch('/api/checkin', {
            method: 'POST', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ sessionId, qrToken: hasil[0].rawValue }),
          }).then((x) => x.json());
          setPesan(r.ok ? `${r.nama} — ${r.hasil === 'baru' ? 'berhasil' : 'sudah check-in'}` : r.alasan);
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
    <div style={{ background: '#fff', border: '1px solid #C9D0E0', borderRadius: 14, padding: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Pindai QR</div>
      {!dukung && <p style={{ fontSize: 11.5, color: '#55617A', margin: '0 0 8px' }}>Browser ini tidak mendukung pemindai QR. Pakai pencarian nama.</p>}
      <video ref={video} playsInline muted style={{ width: '100%', borderRadius: 10, background: '#14233B', display: status === 'nyala' ? 'block' : 'none' }} />
      {status !== 'nyala' && (
        <button onClick={mulai} disabled={!dukung || !sessionId} style={{ width: '100%', padding: '12px 0', borderRadius: 10, border: 0, background: '#14233B', color: '#fff', fontSize: 13, fontWeight: 700, opacity: dukung && sessionId ? 1 : .5 }}>
          {status === 'idle' ? 'Nyalakan kamera' : status === 'proses' ? 'Memeriksa…' : 'Pindai lagi'}
        </button>
      )}
      {pesan && <p style={{ fontSize: 12, margin: '10px 0 0', color: pesan.includes('berhasil') ? '#14563A' : '#B4533C' }}>{pesan}</p>}
    </div>
  );
}
