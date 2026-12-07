'use client';

import { useEffect, useRef, useState } from 'react';

/* Pemindai QR untuk halaman petugas berbasis link. Memakai BarcodeDetector bawaan
   Chrome Android; kalau tidak tersedia, petugas memakai pencarian nama manual. */

type Hasil = { ok: true; hasil: 'baru' | 'sudah'; nama: string; orang: number; waktu: string } | { ok: false; alasan: string };

export default function Pindai({ token, sessionId }: { token: string; sessionId: string }) {
  const video = useRef<HTMLVideoElement | null>(null);
  const selesai = useRef(false);
  const [status, setStatus] = useState<'idle' | 'nyala' | 'hasil'>('idle');
  const [pesan, setPesan] = useState('');
  const [dukung, setDukung] = useState(true);
  const [cari, setCari] = useState('');
  const [daftar, setDaftar] = useState<{ id: string; nama: string; status: string }[]>([]);

  useEffect(() => {
    const id = setTimeout(() => setDukung(typeof window !== 'undefined' && 'BarcodeDetector' in window), 0);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => () => {
    const s = video.current?.srcObject as MediaStream | null;
    s?.getTracks().forEach((t) => t.stop());
  }, []);

  async function kirim(isi: { qrToken?: string; guestId?: string }) {
    const r = await fetch('/api/petugas/checkin', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ token, sessionId, ...isi }),
    }).then((x) => x.json()).catch(() => null) as Hasil | null;
    if (!r) { setPesan('Koneksi gagal. Coba lagi.'); setStatus('hasil'); return; }
    setPesan(r.ok ? `${r.nama} — ${r.hasil === 'baru' ? 'berhasil check-in' : `sudah check-in pukul ${jam(r.waktu)}`}` : r.alasan);
    setStatus('hasil');
  }

  async function mulai() {
    if (!dukung) return;
    selesai.current = false;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (video.current) { video.current.srcObject = stream; await video.current.play(); }
      setStatus('nyala');
      setPesan('');
      const detektor = new (window as unknown as { BarcodeDetector: new (o: { formats: string[] }) => { detect(v: HTMLVideoElement): Promise<{ rawValue: string }[]> } }).BarcodeDetector({ formats: ['qr_code'] });
      const loop = async () => {
        if (!video.current || selesai.current) return;
        const hasil = await detektor.detect(video.current).catch(() => []);
        if (hasil.length) {
          selesai.current = true;
          stream.getTracks().forEach((t) => t.stop());
          await kirim({ qrToken: hasil[0].rawValue });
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

  async function cariTamu() {
    if (!cari.trim()) return;
    const r = await fetch(`/api/petugas/tamu?token=${encodeURIComponent(token)}&sessionId=${encodeURIComponent(sessionId)}&q=${encodeURIComponent(cari.trim())}`)
      .then((x) => x.json()).catch(() => null) as { ok?: boolean; tamu?: { id: string; nama: string; status: string }[] } | null;
    setDaftar(r?.tamu ?? []);
    if (!r?.tamu?.length) setPesan('Nama tidak ditemukan di acara ini.');
  }

  return (
    <section style={{ marginTop: 18 }}>
      <video ref={video} playsInline muted style={{ width: '100%', borderRadius: 12, background: '#0B1523', display: status === 'nyala' ? 'block' : 'none' }} />
      {status !== 'nyala' && (
        <button onClick={mulai} disabled={!dukung} style={{ width: '100%', padding: '13px', borderRadius: 12, border: 0, background: dukung ? '#F2A93B' : '#E4E7EE', color: '#14233B', fontWeight: 700, fontSize: 15, cursor: dukung ? 'pointer' : 'default' }}>
          {dukung ? 'Nyalakan kamera & pindai' : 'Kamera pemindai tidak didukung — cari nama di bawah'}
        </button>
      )}
      {pesan && (
        <p role="status" style={{ marginTop: 12, padding: '12px 14px', borderRadius: 12, background: /berhasil/.test(pesan) ? '#D5EBDD' : '#F6DAD3', fontSize: 14 }}>{pesan}</p>
      )}

      <div style={{ marginTop: 22, borderTop: '1px solid #E4E7EE', paddingTop: 16 }}>
        <label htmlFor="cari-tamu" style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#55617A', marginBottom: 4 }}>CARI NAMA (CADANGAN)</label>
        <div style={{ display: 'flex', gap: 6 }}>
          <input id="cari-tamu" value={cari} onChange={(e) => setCari(e.target.value)} placeholder="Nama tamu" style={{ flex: 1, padding: '10px 12px', borderRadius: 10, border: '1px solid #C9D0E0', fontSize: 14 }} />
          <button onClick={cariTamu} style={{ padding: '10px 14px', borderRadius: 10, border: '1px solid #C9D0E0', background: '#fff', fontSize: 13, cursor: 'pointer' }}>Cari</button>
        </div>
        {daftar.map((t) => (
          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid #F1EEE6' }}>
            <span style={{ fontSize: 14 }}>{t.nama} <span style={{ color: '#8B98B0', fontSize: 12 }}>· {t.status === 'hadir' ? 'RSVP hadir' : 'belum RSVP'}</span></span>
            <button onClick={() => kirim({ guestId: t.id })} disabled={t.status !== 'hadir'} style={{ padding: '7px 10px', borderRadius: 9, border: '1px solid #C9D0E0', background: t.status === 'hadir' ? '#14233B' : '#F3F4F7', color: t.status === 'hadir' ? '#fff' : '#8B98B0', fontSize: 12, cursor: t.status === 'hadir' ? 'pointer' : 'default' }}>Check-in</button>
          </div>
        ))}
      </div>
    </section>
  );
}

function jam(iso: string) {
  try { return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso)); }
  catch { return iso; }
}
