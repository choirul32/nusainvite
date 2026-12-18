'use client';

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { Kepala, Ikon } from './umum';
import { useSurat } from './konteks';
import { desis, siapkanBunyi, suaraSelotip } from './bunyi';
import { kurangiGerak } from './pakai-efek';

/* Ucapan & doa di papan gabus. Daftar awal dari database; kiriman tamu lewat /api/ucapan, lalu kartu
   baru terbang dari kotak tulis dan ditempel selotip. Tanpa tamu: papan tampil, form disembunyikan. */

export type DataUcapan = {
  daftar: { id: string; nama: string; pesan: string; waktu: string }[];
  namaTamu: string | null;
  tokenUcapan: string | null;
  slug: string | null;
  pratinjau: boolean;
  statusUcapan: string | null;
};

type Memo = { id: string; nama: string; pesan: string; waktu: string };

const BATAS_TAMPIL = 20;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const { toast } = useSurat();
  const kotak = useRef<HTMLTextAreaElement>(null);
  const papan = useRef<HTMLDivElement>(null);
  const asal = useRef<DOMRect | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [baru, setBaru] = useState<Memo[]>([]);
  const [pesan, setPesan] = useState('');
  const [nama, setNama] = useState(d.namaTamu ?? '');
  const [kirim, setKirim] = useState(false);
  const [semua, setSemua] = useState(false);
  const bolehForm = Boolean(d.tokenUcapan) || d.pratinjau;

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);
  useEffect(() => {
    if (d.statusUcapan && d.statusUcapan !== 'ok') toast(decodeURIComponent(d.statusUcapan));
  }, [d.statusUcapan, toast]);

  /* Hindari ganda: kiriman lokal yang sudah muncul dari server (setelah router.refresh RSVP) disembunyikan. */
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.pesan.trim() === b.pesan && x.nama === b.nama));
  const semuaMemo = [...lokal, ...d.daftar];
  const tampil = semua ? semuaMemo : semuaMemo.slice(0, BATAS_TAMPIL);
  const idTerbaru = lokal[0]?.id ?? '';

  /* Kartu baru terbang dari kotak tulis ke posisinya di papan (gerak FLIP), lalu selotip ditekan. */
  useLayoutEffect(() => {
    const a = asal.current;
    const memo = idTerbaru ? papan.current?.querySelector<HTMLElement>(`[data-memo="${idTerbaru}"]`) : null;
    asal.current = null;
    if (!a || !memo || kurangiGerak()) return;
    const b = memo.getBoundingClientRect();
    memo.classList.add('sc-baru');
    memo.style.transition = 'none';
    memo.style.transform = `translate3d(${a.left + a.width / 2 - (b.left + b.width / 2)}px,${a.top + a.height / 2 - (b.top + b.height / 2)}px,0) rotate(-10deg) scale(1.08)`;
    memo.style.opacity = '.5';
    void memo.offsetWidth;
    memo.style.transition = 'transform .8s var(--e-kertas), opacity .4s';
    memo.style.transform = ''; memo.style.opacity = '';
    desis(0.3, 2200, 0.7, 0.12);
    timer.current.push(
      setTimeout(suaraSelotip, 760),
      setTimeout(() => { memo.style.transition = ''; memo.classList.remove('sc-baru'); }, 1300),
    );
  }, [idTerbaru]);

  const kirimKeServer = async (teks: string): Promise<{ ok: boolean; teks: string }> => {
    if (d.pratinjau) return { ok: true, teks: '' };
    try {
      const fd = new FormData();
      fd.set('token', d.tokenUcapan ?? '');
      fd.set('slug', d.slug ?? '');
      fd.set('pesan', teks);
      const r = await fetch('/api/ucapan', { method: 'POST', body: fd, headers: { 'x-ucapan-json': '1' } });
      const j = (await r.json().catch(() => ({}))) as { ok?: boolean; galat?: string; alasan?: string };
      return j.ok ? { ok: true, teks: '' } : { ok: false, teks: j.galat || j.alasan || 'Ucapan gagal dikirim. Coba lagi.' };
    } catch {
      return { ok: false, teks: 'Koneksi bermasalah. Coba lagi.' };
    }
  };

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (!teks || kirim) return;
    setKirim(true);
    siapkanBunyi();
    asal.current = kotak.current?.getBoundingClientRect() ?? null;
    const hasil = await kirimKeServer(teks);
    setKirim(false);
    if (!hasil.ok) { asal.current = null; toast(hasil.teks); return; }
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: nama.trim() || d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPesan('');
    toast(d.pratinjau ? 'Pratinjau: ucapan tidak dikirim.' : 'Doa & ucapan ditempel. Terima kasih!');
  };

  return (
    <section className="sc-kertas sc-m-kiri" style={{ ['--r' as string]: '.5deg' }}>
      <div className="sc-isi sc-gabus sc-terang">
        <Kepala label="Buku Tamu" judul="Ucapan & Doa" />
        {bolehForm ? (
          <form className="sc-kartu-tulis sc-muncul" onSubmit={saatKirim}>
            <span className="sc-paku" aria-hidden="true" />
            <label className="sc-isian">
              <span>Nama Pengirim</span>
              <input type="text" value={nama} readOnly={Boolean(d.namaTamu)} placeholder="Nama Anda" required maxLength={60} onChange={(e) => setNama(e.target.value)} />
            </label>
            <label className="sc-isian">
              <span>Doa &amp; Harapan</span>
              <textarea ref={kotak} rows={3} value={pesan} placeholder="Tuliskan doa terbaik…" required maxLength={400} onChange={(e) => setPesan(e.target.value)} />
            </label>
            <button className="sc-btn sc-btn-utama" style={{ width: '100%' }} type="submit" disabled={kirim}>
              <Ikon id="hati" />{kirim ? 'Menempel…' : 'Tempel di Papan'}
            </button>
          </form>
        ) : (
          <p className="sc-pengantar sc-muncul">Ucapan hanya bisa ditulis lewat tautan pribadi yang dikirim tuan rumah.</p>
        )}
        <div className="sc-papan" ref={papan} aria-live="polite">
          {tampil.map((u) => (
            <article className="sc-memo" key={u.id} data-memo={u.id}>
              <p>{u.pesan}</p>
              <footer><b>{u.nama}</b><time>{u.waktu}</time></footer>
            </article>
          ))}
        </div>
        {semuaMemo.length > BATAS_TAMPIL ? (
          <button type="button" className="sc-btn sc-btn-garis sc-lebih" onClick={() => setSemua((s) => !s)}>
            {semua ? 'Tampilkan lebih sedikit' : `Lihat semua (${semuaMemo.length})`}
          </button>
        ) : null}
      </div>
    </section>
  );
}
