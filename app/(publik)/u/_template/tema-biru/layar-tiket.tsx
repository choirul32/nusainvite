'use client';

import { motion } from 'motion/react';
import { IkonPesawat, IkonPesawatIsi, IkonKalender, IkonJam, IkonPin } from './ikon';
import { HitungMundur, KodeBerputar } from './animasi';
import type { Konteks } from './tipe';

/* Layar 1: boarding pass pribadi — nama tamu, sesi, waktu, dan QR check-in. */
export default function LayarTiket({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, guest, nama, sesi1, sesi2, kodeSesi, waktu, hadir, urlQr, kurangi, muncul, wadah, miringTiket, lepasMiring, miringX, miringY, keHalaman, indeksRsvp, indeksUcapan } = v;

  return (
    <motion.div
      className="tb-ticket"
      variants={wadah}
      initial="sembunyi"
      animate={aktif ? 'tampil' : 'sembunyi'}
      onPointerMove={miringTiket}
      onPointerLeave={lepasMiring}
      style={{ rotateX: miringX, rotateY: miringY, transformPerspective: 900 }}
    >
      <div className="tb-main">
        {hadir && <div className="tbx-cap" aria-hidden>CONFIRMED</div>}
        <div className="tb-band">
          <span className="tb-band-title">
            <IkonPesawat /> Wedding Boarding Pass
          </span>
          <span className="tb-band-meta">DIGITAL INVITATION</span>
        </div>

        <div className="tb-body">
          {guest.nama && (
            <motion.div className="tb-kepada" variants={muncul}>
              <div>
                <div className="tb-kepada-label">Kepada Yth.</div>
                <div className="tb-kepada-nama">{guest.nama}</div>
              </div>
              <span className="tb-badge">{guest.kuota} orang</span>
            </motion.div>
          )}

          <motion.div variants={muncul}>
            <div className="tb-eyebrow">{acara.tagline || 'The Wedding of'}</div>
            <h1 className="tb-display tb-couple">
              {nama}
              <span style={{ color: 'var(--tb-rose)', fontSize: '0.5em', marginLeft: 6 }}>♥</span>
            </h1>
          </motion.div>

          <motion.div variants={muncul}>
            <HitungMundur mulai={sesi1?.mulai} />
          </motion.div>

          {sesi1 && (sesi2 ? (
            <motion.div className="tb-route" variants={muncul}>
              <div>
                <div className="tb-route-kode"><KodeBerputar teks={kodeSesi(sesi1.nama)} /></div>
                <div className="tb-route-kota">{sesi1.nama}</div>
                <div className="tb-route-ket">(Pemberangkatan)</div>
              </div>
              <div className={`tb-route-garis${aktif ? ' tbx-route-jalan' : ''}`} aria-hidden>
                <span className="tb-route-dash" />
                <span className="tb-route-jejak" />
                <span className="tb-route-pesawat"><IkonPesawatIsi size={18} /></span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="tb-route-kode"><KodeBerputar teks={kodeSesi(sesi2.nama)} /></div>
                <div className="tb-route-kota">{sesi2.nama}</div>
                <div className="tb-route-ket">(Tujuan: Menikah)</div>
              </div>
            </motion.div>
          ) : (
            <motion.div className="tb-route" variants={muncul} style={{ justifyContent: 'center' }}>
              <div style={{ textAlign: 'center' }}>
                <div className="tb-route-kode"><KodeBerputar teks={kodeSesi(sesi1.nama)} /></div>
                <div className="tb-route-kota">{sesi1.nama}</div>
                <div className="tb-route-ket">(Tujuan: Menikah)</div>
              </div>
            </motion.div>
          ))}

          <motion.div className="tb-info" variants={muncul}>
            <div className="tb-info-baris">
              <IkonKalender />
              <div>
                <div className="tb-info-label">Hari, Tanggal</div>
                <div className="tb-info-nilai">{sesi1 ? waktu[sesi1.id] : 'Menyusul'}</div>
              </div>
            </div>
            {sesi2 && (
              <div className="tb-info-baris">
                <IkonJam />
                <div>
                  <div className="tb-info-label">Waktu {sesi2.nama}</div>
                  <div className="tb-info-nilai">{waktu[sesi2.id]}</div>
                </div>
              </div>
            )}
            <div className="tb-info-baris">
              <IkonPin />
              <div>
                <div className="tb-info-label">Gate (Lokasi Acara)</div>
                <div className="tb-info-nilai">{sesi1?.lokasi || sesi2?.lokasi || 'Lokasi menyusul'}</div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div className="tb-strip" variants={muncul}>
          <div>
            <div className="tb-strip-label">Seat</div>
            <div className="tb-strip-nilai">{guest.kategori || 'Tamu'}</div>
          </div>
          <div>
            <div className="tb-strip-label">Class</div>
            <div className="tb-strip-nilai">Family &amp; Friends</div>
          </div>
          <div>
            <div className="tb-strip-label">Baggage</div>
            <div className="tb-strip-nilai">Doa &amp; Restu</div>
          </div>
          <div>
            <div className="tb-strip-label">In-flight</div>
            <div className="tb-strip-nilai">{acara.inFlight || 'Jamuan Makan'}</div>
          </div>
        </motion.div>

        {/* Barcode dicetak bertahap saat halaman tiket aktif. */}
        <div className="tb-barcode" aria-hidden>
          {Array.from({ length: 34 }, (_, i) => (
            <i
              key={i}
              style={{
                '--i': i,
                width: `${(i * 5) % 3 + 1}px`,
                height: `${55 + ((i * 13) % 45)}%`,
              } as React.CSSProperties}
            />
          ))}
        </div>
      </div>

      <motion.aside className="tb-stub" variants={muncul}>
        <span className="tb-stub-celah tb-stub-celah-atas" aria-hidden />
        <span className="tb-stub-celah tb-stub-celah-bawah" aria-hidden />
        <div className="tb-band" style={{ padding: '9px 12px' }}>
          <span className="tb-band-title" style={{ fontSize: 10 }}>
            <IkonPesawat size={13} /> Invitation Pass
          </span>
        </div>
        <div className="tb-stub-isi">
          <div className="tb-qr">
            {hadir && guest.qrToken && urlQr ? (
              <img src={urlQr} alt={`QR boarding pass ${guest.nama}`} width={148} height={148} />
            ) : (
              <svg width="148" height="148" viewBox="0 0 36 36" fill="currentColor" aria-label={guest.nama ? 'QR muncul setelah konfirmasi hadir' : 'QR hanya untuk tautan pribadi'} style={{ color: 'var(--tb-muted)' }}>
                <rect x="2" y="2" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <rect x="5" y="5" width="4" height="4" />
                <rect x="24" y="2" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <rect x="27" y="5" width="4" height="4" />
                <rect x="2" y="24" width="10" height="10" rx="1" fill="none" stroke="currentColor" strokeWidth="2.2" />
                <rect x="5" y="27" width="4" height="4" />
                <rect x="15" y="4" width="3" height="3" /><rect x="20" y="8" width="3" height="3" />
                <rect x="16" y="16" width="4" height="4" style={{ fill: 'var(--tb-primary)' }} />
                <rect x="24" y="15" width="3" height="3" /><rect x="28" y="23" width="4" height="4" />
                <rect x="16" y="28" width="4" height="4" />
              </svg>
            )}
            {hadir && guest.qrToken && !kurangi && (
              <motion.span
                className="tb-qr-cincin"
                animate={{ opacity: [0.15, 0.55, 0.15], scale: [1, 1.02, 1] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                aria-hidden
              />
            )}
          </div>
          <span className="tb-badge" style={{ background: 'var(--tb-secondary-container)', color: 'var(--tb-primary)' }}>
            {hadir ? 'Scan saat masuk' : guest.nama ? 'Scan RSVP' : 'Tautan pribadi'}
          </span>
          <span className="tb-serial">{hadir ? `PASS ${guest.nama.slice(0, 3).toUpperCase()}-${guest.kuota}` : guest.nama ? 'Belum konfirmasi' : 'Butuh tautan pribadi'}</span>
          {guest.nama ? (
            <motion.button
              type="button"
              onClick={() => keHalaman(indeksRsvp)}
              className="tb-tombol tb-tombol-isi tb-tombol-blok"
              whileHover={kurangi ? undefined : { y: -1 }}
              whileTap={kurangi ? undefined : { scale: 0.97 }}
              style={{ marginTop: 4 }}
            >
              {hadir ? 'Ubah konfirmasi' : 'Konfirmasi kehadiran'}
            </motion.button>
          ) : (
            <span className="tb-serial" style={{ lineHeight: 1.5, textAlign: 'center' }}>
              Minta tautan pribadi ke tuan rumah untuk RSVP.
            </span>
          )}
          {indeksUcapan !== null && (
            <button type="button" className="tb-tautan-kecil" onClick={() => keHalaman(indeksUcapan)}>
              Tulis ucapan &amp; doa
            </button>
          )}
        </div>
      </motion.aside>
    </motion.div>
  );
}
