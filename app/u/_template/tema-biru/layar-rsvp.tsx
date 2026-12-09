'use client';

import Link from 'next/link';
import { motion } from 'motion/react';
import type { Konteks } from './tipe';

/* Layar 6: konfirmasi RSVP + QR boarding pass. */
export default function LayarRsvp({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { guest, sesi, waktu, rsvp, batasTeks, token, urlQr, kurangi, muncul, hadir, kadaluarsa, kirim, hasilRsvp, kirimRsvp, keHalaman, indeksUcapan } = v;

  return (
    <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
      <div className="tb-band">
        <span className="tb-band-title">Check-in &amp; Konfirmasi RSVP</span>
        <span className="tb-badge" style={{ background: 'var(--tb-primary)', color: '#fff' }}>{guest.kategori || 'VIP'}</span>
      </div>
      <div className="tb-seksi-isi">
        {hasilRsvp && (
          <motion.div
            className={hasilRsvp.ok ? 'tb-pesan-ok' : 'tb-pesan-err'}
            role="status"
            initial={kurangi ? undefined : { opacity: 0, scale: 0.96 }}
            animate={kurangi ? undefined : { opacity: 1, scale: 1 }}
          >
            {hasilRsvp.ok ? '✓ ' : ''}{hasilRsvp.teks}
          </motion.div>
        )}

        {!kadaluarsa ? (
          <form action="/api/rsvp" method="post" onSubmit={kirimRsvp}>
            <input type="hidden" name="token" value={token} />
            {sesi.map((s) => {
              const r = rsvp[s.id];
              return (
                <fieldset key={s.id} className="tb-fieldset">
                  <legend>{s.nama} · {waktu[s.id]}</legend>
                  <input type="hidden" name={`session_${s.id}`} value={s.id} />
                  <label className="tb-radio">
                    <input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={r?.status === 'hadir'} /> Hadir
                  </label>
                  <label className="tb-radio">
                    <input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={r?.status === 'tidak'} /> Berhalangan
                  </label>
                  <label className="tb-radio" style={{ justifyContent: 'space-between' }}>
                    <span>Jumlah orang</span>
                    <select className="tb-select" name={`jumlah_${s.id}`} defaultValue={String(r?.jumlah ?? Math.min(2, guest.kuota))}>
                      {Array.from({ length: guest.kuota }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                  </label>
                </fieldset>
              );
            })}
            <motion.button
              type="submit"
              disabled={kirim}
              className="tb-tombol tb-tombol-isi tb-tombol-blok"
              style={{ padding: '13px 16px', fontSize: 13 }}
              whileTap={kurangi ? undefined : { scale: 0.97 }}
            >
              {kirim ? 'Mengirim…' : 'Kirim konfirmasi'}
            </motion.button>
            {batasTeks && <p className="tb-teks" style={{ marginTop: 8 }}>Bisa diubah sampai {batasTeks}.</p>}
          </form>
        ) : (
          <div className="tb-pesan-err" style={{ background: '#fcecc8', borderColor: '#f0dca6', color: '#8a6109' }}>
            {guest.nama
              ? 'Batas ubah RSVP sudah lewat. Hubungi panitia untuk perubahan.'
              : 'RSVP hanya bisa lewat tautan pribadi yang dikirim tuan rumah.'}
          </div>
        )}

        {hadir && guest.qrToken && urlQr && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'var(--tb-low)', border: '1px solid var(--tb-secondary-container)', borderRadius: 14, padding: 12 }}>
            <div className="tb-qr" style={{ padding: 6 }}>
              <img src={urlQr} alt={`QR boarding pass ${guest.nama}`} width={96} height={96} style={{ width: 96, height: 96 }} />
            </div>
            <div>
              <div className="tb-info-label">Boarding pass</div>
              <div className="tb-info-nilai">Tunjukkan QR ini di meja registrasi.</div>
              <div className="tb-info-sub">Satu tamu hanya bisa check-in sekali per sesi.</div>
            </div>
          </div>
        )}

        {indeksUcapan !== null && (
          <button type="button" className="tb-tautan-kecil" onClick={() => keHalaman(indeksUcapan)}>
            Tulis ucapan &amp; doa →
          </button>
        )}

        <p className="tb-teks" style={{ fontSize: 11 }}>
          Data kamu dipakai hanya untuk undangan dan check-in, dan bisa diminta dihapus ke panitia.
        </p>

        <footer className="tb-kaki">
          Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
        </footer>
      </div>
    </motion.div>
  );
}
