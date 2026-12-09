'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import { IkonPesawat } from './ikon';
import type { Konteks } from './tipe';

/* Layar buku tamu: daftar ucapan yang sudah masuk dan form untuk tamu bertoken.
   Ucapan dikirim sebagai POST biasa, jadi tetap bekerja tanpa JavaScript. */
export default function LayarUcapan({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, guest, slug, ucapan, aksiUcapan, statusUcapan, muncul } = v;

  return (
    <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
      <div className="tb-band">
        <span className="tb-band-title"><IkonPesawat size={13} /> Buku Tamu · Ucapan &amp; Doa</span>
        <span className="tb-band-meta">GUESTBOOK</span>
      </div>
      <div className="tb-seksi-isi">
        {statusUcapan && (
          <div className={statusUcapan === 'ok' ? 'tb-pesan-ok' : 'tb-pesan-err'} role="status">
            {statusUcapan === 'ok' ? '✓ Ucapan terkirim. Terima kasih!' : statusUcapan}
          </div>
        )}

        {aksiUcapan && guest.nama ? (
          <form action={aksiUcapan.aksi} method="post" style={{ display: 'grid', gap: 8 }}>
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
              placeholder={`Tulis ucapan untuk ${acara.nama1} & ${acara.nama2}…`}
            />
            <div className="tb-ucapan-aksi">
              <button type="submit" className="tb-tombol tb-tombol-isi">Kirim ucapan</button>
              <span className="tb-teks">Terkirim sebagai {guest.nama}.</span>
            </div>
          </form>
        ) : (
          <p className="tb-teks">Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.</p>
        )}

        {ucapan.length > 0 ? (
          <div className="tb-ucapan-daftar">
            {ucapan.map((u) => (
              <article className="tb-ucapan-item" key={u.id}>
                <div className="tb-ucapan-kepala">
                  <span className="tb-ucapan-nama">{u.nama}</span>
                  <span>{u.waktu}</span>
                </div>
                <p className="tb-ucapan-teks">{u.pesan}</p>
              </article>
            ))}
          </div>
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
