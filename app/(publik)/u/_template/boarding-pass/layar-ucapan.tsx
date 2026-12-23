'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { LayarProps } from './tipe';

/* Layar terakhir, sisi tulis kartu pos: daftar ucapan yang sudah masuk dan form untuk tamu bertoken.
   Ucapan dikirim lewat fetch supaya tamu tetap di layar ini (POST biasa akan
   memuat ulang halaman dan mengembalikan mereka ke pintu masuk). Tanpa
   JavaScript, form tetap bekerja sebagai POST biasa ke /api/ucapan. */
export default function LayarUcapan({ v }: LayarProps) {
  const { acara, guest, slug, ucapan, aksiUcapan, statusUcapan, pratinjau } = v;
  const router = useRouter();
  const bisaTulis = Boolean(guest.nama && (aksiUcapan || pratinjau));
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState('');
  const [tampilSemua, setTampilSemua] = useState(false);
  const [hasil, setHasil] = useState<{ ok: boolean; teks: string } | null>(
    statusUcapan
      ? { ok: statusUcapan === 'ok', teks: statusUcapan === 'ok' ? 'Ucapan terkirim. Terima kasih!' : statusUcapan }
      : null,
  );

  /* Daftar bisa sampai 100 ucapan; render 20 terbaru dulu supaya layar tetap ringan. */
  const batasTampil = 20;
  const daftar = tampilSemua ? ucapan : ucapan.slice(0, batasTampil);

  const kirimUcapan = useCallback(async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim || !pesan.trim()) return;
    if (pratinjau) {
      setHasil({ ok: true, teks: 'Pratinjau: ucapan tidak dikirim.' });
      return;
    }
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
        setHasil({ ok: true, teks: 'Ucapan terkirim. Terima kasih!' });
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
  }, [kirim, pesan, router, pratinjau]);

  return (
    <article className="lv-ucapan">
      <section className={`lv-tulis${bisaTulis ? '' : ' lv-tulis-kunci'}`}>
        <h2 className="lv-judul-kecil">Kirim kartu pos untuk {acara.nama1 || 'mempelai'} &amp; {acara.nama2 || 'pasangan'}</h2>
        {hasil && <p className={hasil.ok ? 'lv-pesan-ok' : 'lv-pesan-galat'} role="status">{hasil.teks}</p>}
        {bisaTulis ? (
          <form action={aksiUcapan?.aksi} method="post" onSubmit={kirimUcapan}>
            <input type="hidden" name="token" value={aksiUcapan?.kunci ?? ''} />
            <input type="hidden" name="slug" value={slug ?? ''} />
            <label htmlFor="lv-pesan" className="lv-label">Ucapan &amp; doa</label>
            <textarea
              id="lv-pesan"
              name="pesan"
              rows={4}
              maxLength={500}
              required
              value={pesan}
              onChange={(e) => {
                setPesan(e.target.value);
                if (hasil) setHasil(null);
              }}
              placeholder="Tulis ucapanmu di sini…"
            />
            <div className="lv-tulis-aksi">
              <span className="lv-teks">Dari {guest.nama} · {pesan.length}/500</span>
              <button type="submit" className="lv-tombol lv-tombol-isi" disabled={kirim} aria-disabled={kirim || !pesan.trim()}>{kirim ? 'Mengirim…' : 'Kirim ucapan'}</button>
            </div>
          </form>
        ) : (
          <p className="lv-teks">
            Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.
          </p>
        )}
      </section>

      <section className="lv-terima">
        <h2 className="lv-label">Kartu pos masuk{ucapan.length > 0 ? ` · ${ucapan.length}` : ''}</h2>
        {/* Daftar panjang memang digulir; jangan ikut mengecilkan isi layar. */}
        <div className="lv-gulir" data-bebas>
          {ucapan.length === 0 && <p className="lv-teks">Jadilah yang pertama menulis ucapan.</p>}
          {daftar.map((u) => (
            <article key={u.id}>
              <p>{u.pesan}</p>
              <footer><strong>{u.nama}</strong><time>{u.waktu}</time></footer>
            </article>
          ))}
          {ucapan.length > batasTampil && (
            <button type="button" className="lv-tautan" onClick={() => setTampilSemua((semua) => !semua)}>
              {tampilSemua ? 'Tampilkan lebih sedikit' : `Lihat semua (${ucapan.length})`}
            </button>
          )}
        </div>
      </section>
    </article>
  );
}
