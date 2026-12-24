'use client';

import type { KeadaanUcapan } from './pakai-ucapan';

/** Isian doa dan ucapan. Tanpa tautan pribadi, tamu hanya bisa membaca. */
export default function IsianUcapan({ u, tombol = 'Kirim doa' }: { u: KeadaanUcapan; tombol?: string }) {
  if (!u.bisa) return <p className="ad-pengantar">Ini undangan umum. Doa bisa dikirim lewat tautan pribadi dari mempelai.</p>;
  return (
    <form className="ad-form" onSubmit={u.saatKirim} noValidate>
      <label className="ad-isian">Doa dari {u.nama}
        <textarea rows={4} maxLength={400} value={u.pesan} onChange={(e) => u.setPesan(e.target.value)} placeholder="Tulis doa atau ucapan" />
      </label>
      <button className="ad-tombol ad-utama" type="submit" disabled={u.kirim}>{u.kirim ? 'Mengirim…' : tombol}</button>
      <p className={`ad-status${u.status.galat ? ' ad-galat' : ''}`} role="status">{u.status.teks}</p>
    </form>
  );
}

/** Kartu doa yang sedang dibaca. */
export function BacaDoa({ u }: { u: KeadaanUcapan }) {
  const d = u.aktif ?? u.semua[0];
  return (
    <div className="ad-baca" aria-live="polite">
      {d ? <blockquote key={d.id}><p>{d.pesan}</p><footer><b>{d.nama}</b> <small>{d.waktu}</small></footer></blockquote> : <p>Jadilah yang pertama mengirim doa.</p>}
    </div>
  );
}
