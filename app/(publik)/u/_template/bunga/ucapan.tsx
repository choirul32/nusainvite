'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import { kirimUcapan } from '../popup-jawa/kirim';
import { siapkanBunyi, suaraKertas } from '../popup-jawa/bunyi';

/* Ucapan sebagai kartu bertangkai seperti di karangan bunga, digeser ke samping. Kiriman lokal
   disembunyikan begitu daftar dari server sudah memuatnya. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const deret = useRef<HTMLUListElement>(null);
  const [baru, setBaru] = useState<DataUcapan['daftar']>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>({ teks: '', galat: false });
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.nama === b.nama && x.pesan.trim() === b.pesan));
  const semua = [...lokal, ...d.daftar];

  const saatKirim = async (e: FormEvent) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setStatus({ teks: 'Tulis ucapan minimal 3 huruf.', galat: true }); return; }
    siapkanBunyi();
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!r.ok) { setStatus({ teks: r.teks, galat: true }); return; }
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPesan('');
    setStatus({ teks: d.pratinjau ? 'Pratinjau: ucapan tidak dikirim.' : 'Kartu Anda sudah terpasang. Terima kasih.', galat: false });
    suaraKertas();
    deret.current?.scrollTo({ left: 0 });
  };

  return (
    <>
      {semua.length > 0 ? (
        <ul className="bk-kartu-deret" ref={deret} tabIndex={0} aria-label="Ucapan tamu, geser ke samping">
          {semua.map((u) => (
            <li key={u.id}>
              <div><p>{u.pesan}</p><b>{u.nama}</b><small>{u.waktu}</small></div>
            </li>
          ))}
        </ul>
      ) : <p className="bk-pengantar">Belum ada kartu. Jadilah yang pertama menulis.</p>}
      {d.tokenUcapan || d.pratinjau ? (
        <form className="bk-form" onSubmit={saatKirim} noValidate>
          <label className="bk-isian">Kartu dari {d.namaTamu || 'Anda'}
            <textarea rows={4} maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis doa atau ucapan" />
          </label>
          <button className="bk-tombol bk-utama" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Pasang kartu'}</button>
          <p className={`bk-status${status.galat ? ' bk-galat' : ''}`} role="status">{status.teks}</p>
        </form>
      ) : <p className="bk-pengantar">Ini undangan umum. Ucapan bisa dikirim lewat tautan pribadi dari mempelai.</p>}
    </>
  );
}
