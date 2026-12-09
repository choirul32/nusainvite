'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'motion/react';
import { IkonPesawat } from './ikon';
import type { Konteks } from './tipe';

/* Layar buku tamu: daftar ucapan yang sudah masuk dan form untuk tamu bertoken.
   Ucapan dikirim lewat fetch supaya tamu tetap di layar ini (POST biasa akan
   memuat ulang halaman dan mengembalikan mereka ke pintu masuk). Tanpa
   JavaScript, form tetap bekerja sebagai POST biasa ke /api/ucapan. */
export default function LayarUcapan({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, guest, slug, ucapan, aksiUcapan, statusUcapan, pratinjau, muncul } = v;
  const router = useRouter();
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState('');
  const [tampilSemua, setTampilSemua] = useState(false);
  const [hasil, setHasil] = useState<{ ok: boolean; teks: string } | null>(
    statusUcapan
      ? { ok: statusUcapan === 'ok', teks: statusUcapan === 'ok' ? '✓ Ucapan terkirim. Terima kasih!' : statusUcapan }
      : null,
  );

  /* Daftar bisa sampai 100 ucapan; render 20 terbaru dulu supaya layar tetap ringan. */
  const batasTampil = 20;
  const daftar = tampilSemua ? ucapan : ucapan.slice(0, batasTampil);

  const kirimUcapan = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim || !pesan.trim()) return;
    const form = e.currentTarget;
    /* Peramban tanpa fetch (jarang): jatuhkan ke POST biasa yang sudah ada. */
    if (typeof fetch !== 'function') {
      HTMLFormElement.prototype.submit.call(form);
      return;
    }
    setKirim(true);
    try {
      const r = await fetch('/api/ucapan', {
        method: 'POST',
        body: new FormData(form),
        headers: { 'x-ucapan-json': '1' },
      });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string; alasan?: string };
      if (j.ok) {
        setHasil({ ok: true, teks: '✓ Ucapan terkirim. Terima kasih!' });
        setPesan('');
        navigator.vibrate?.(20);
        router.refresh();
      } else {
        setHasil({ ok: false, teks: j.galat || j.alasan || 'Gagal mengirim. Coba lagi.' });
      }
    } catch {
      setHasil({ ok: false, teks: 'Koneksi bermasalah. Coba lagi.' });
    } finally {
      setKirim(false);
    }
  }, [kirim, pesan, router]);

  return (
    <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
      <div className="tb-band">
        <span className="tb-band-title"><IkonPesawat size={13} /> Buku Tamu · Ucapan &amp; Doa</span>
        <span className="tb-band-meta">GUESTBOOK{ucapan.length > 0 ? ` · ${ucapan.length}` : ''}</span>
      </div>
      <div className="tb-seksi-isi">
        {hasil && (
          <div className={hasil.ok ? 'tb-pesan-ok' : 'tb-pesan-err'} role="status">
            {hasil.teks}
          </div>
        )}

        {aksiUcapan && guest.nama ? (
          <form action={aksiUcapan.aksi} method="post" onSubmit={kirimUcapan} style={{ display: 'grid', gap: 8 }}>
            <input type="hidden" name="token" value={aksiUcapan.kunci} />
            <input type="hidden" name="slug" value={slug ?? ''} />
            <label htmlFor="tb-pesan-ucapan" className="tb-info-label">Ucapan Anda</label>
            <textarea
              id="tb-pesan-ucapan"
              name="pesan"
              className="tb-isian"
              rows={3}
              maxLength={500}
              required
              value={pesan}
              onChange={(e) => {
                setPesan(e.target.value);
                if (hasil) setHasil(null);
              }}
              placeholder={`Tulis ucapan untuk ${acara.nama1} & ${acara.nama2}…`}
            />
            <div className="tb-ucapan-aksi">
              <button
                type="submit"
                className="tb-tombol tb-tombol-isi"
                disabled={kirim}
                aria-disabled={kirim || !pesan.trim()}
              >
                {kirim ? 'Mengirim…' : 'Kirim ucapan'}
              </button>
              <span className="tb-teks">Terkirim sebagai {guest.nama}.</span>
              <span className="tb-teks tb-hitung-pesan" aria-hidden>{pesan.length}/500</span>
            </div>
          </form>
        ) : (
          <p className="tb-teks">
            {pratinjau
              ? 'Pratinjau: pengiriman ucapan tidak aktif.'
              : 'Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
          </p>
        )}

        {ucapan.length > 0 ? (
          <>
            <div className="tb-ucapan-daftar">
              {daftar.map((u, i) => (
                <article className={`tb-ucapan-item${i === 0 && hasil?.ok ? ' tb-ucapan-baru' : ''}`} key={u.id}>
                  <div className="tb-ucapan-kepala">
                    <span className="tb-ucapan-nama">{u.nama}</span>
                    <span>{u.waktu}</span>
                  </div>
                  <p className="tb-ucapan-teks">{u.pesan}</p>
                </article>
              ))}
            </div>
            {ucapan.length > batasTampil && (
              <button
                type="button"
                className="tb-lihat-semua"
                onClick={() => setTampilSemua((semua) => !semua)}
              >
                {tampilSemua ? 'Tampilkan lebih sedikit' : `Lihat semua (${ucapan.length})`}
              </button>
            )}
          </>
        ) : (
          <p className="tb-teks">Jadilah yang pertama menulis ucapan.</p>
        )}

        <footer className="tb-kaki">
          Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
        </footer>
      </div>
    </motion.div>
  );
}
