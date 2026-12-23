'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { LayarProps } from './tipe';

/* Layar check-in: RSVP per sesi. Setelah tersimpan hadir, kerangka mengantar tamu ke
   tiket untuk melihat cap dan QR, jadi QR tidak diulang di sini. */
export default function LayarRsvp({ v }: LayarProps) {
  const { acara, guest, sesi, waktu, rsvp, batasTeks, token, pratinjau, hadir, kadaluarsa, kirim, hasilRsvp, kirimRsvp, keHalaman, adaHalaman } = v;
  const bisaIsi = !kadaluarsa || (pratinjau && Boolean(guest.nama));
  /* Jumlah orang hanya relevan bila hadir. */
  const [pilihan, setPilihan] = useState<Record<string, string>>(
    () => Object.fromEntries(Object.entries(rsvp).map(([id, r]) => [id, r.status])),
  );

  return (
    <article className="lv-checkin">
      <section className="lv-formulir">
        <header className="lv-pita"><span>Check-in counter</span><span>{guest.nomorMeja || guest.kategori}</span></header>
        <div className={`lv-gulir${bisaIsi ? '' : ' lv-formulir-kunci'}`}>
          {hasilRsvp && <p className={hasilRsvp.ok ? 'lv-pesan-ok' : 'lv-pesan-galat'} role="status">{hasilRsvp.teks}</p>}
          {bisaIsi ? (
            <form action="/api/rsvp" method="post" onSubmit={kirimRsvp}>
              <input type="hidden" name="token" value={token} />
              {sesi.map((s) => {
                const r = rsvp[s.id];
                return (
                  <fieldset key={s.id}>
                    <legend>{s.nama} <small>{waktu[s.id]}</small></legend>
                    <input type="hidden" name={`session_${s.id}`} value={s.id} />
                    <div className="lv-pilihan">
                      {([['hadir', 'Hadir'], ['tidak', 'Berhalangan']] as const).map(([nilai, teks]) => (
                        <label key={nilai}>
                          <input
                            type="radio"
                            name={`status_${s.id}`}
                            value={nilai}
                            defaultChecked={r?.status === nilai}
                            onChange={() => setPilihan((p) => ({ ...p, [s.id]: nilai }))}
                          />
                          <span>{teks}</span>
                        </label>
                      ))}
                      <label className={`lv-jumlah${pilihan[s.id] === 'tidak' ? ' lv-redup' : ''}`}>
                        <span className="lv-sr">Jumlah orang untuk {s.nama}</span>
                        <select name={`jumlah_${s.id}`} defaultValue={String(r?.jumlah || Math.min(2, guest.kuota))}>
                          {Array.from({ length: guest.kuota }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} orang</option>)}
                        </select>
                      </label>
                    </div>
                  </fieldset>
                );
              })}
              <button type="submit" disabled={kirim} className="lv-tombol lv-tombol-isi lv-tombol-blok">{kirim ? 'Mengirim…' : 'Kirim konfirmasi'}</button>
              {batasTeks && <p className="lv-teks">Bisa diubah sampai {batasTeks}.</p>}
            </form>
          ) : (
            <p className="lv-pesan-info">
              {guest.nama
                ? 'Batas ubah RSVP sudah lewat. Hubungi panitia untuk perubahan.'
                : 'RSVP hanya bisa lewat tautan pribadi yang dikirim tuan rumah.'}
            </p>
          )}
        </div>
      </section>

      <aside className="lv-lepas">
        <div>
          <p className="lv-judul-kecil">{acara.quotePenutup || 'Sampai jumpa di hari bahagia kami.'}</p>
          {hadir && <button type="button" className="lv-tombol" onClick={() => keHalaman('tiket')}>Lihat QR di tiket</button>}
          {adaHalaman('ucapan') && <button type="button" className="lv-tombol" onClick={() => keHalaman('ucapan')}>Tulis ucapan</button>}
        </div>
        <p className="lv-kaki">
          Data kamu dipakai hanya untuk undangan dan check-in, dan bisa diminta dihapus ke panitia. Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
        </p>
      </aside>
    </article>
  );
}
