'use client';

import { motion } from 'motion/react';
import { IkonPesawat, IkonKalender, IkonJam, IkonPin } from './ikon';
import { HitungMundur, KodeBerputar } from './animasi';
import type { Konteks } from './tipe';

/* Layar 1: boarding pass pribadi — nama tamu, sesi, waktu, dan QR check-in. */
export default function LayarTiket({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, guest, nama, sesi1, sesi2, kodeSesi, waktu, hadir, urlQr, token, kurangi, muncul, wadah, miringTiket, lepasMiring, miringX, miringY, keHalaman, indeksRsvp } = v;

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
          <motion.div className="tb-kepada" variants={muncul}>
            <div>
              <div className="tb-kepada-label">Kepada Yth.</div>
              <div className="tb-kepada-nama">{guest.nama}</div>
            </div>
            <span className="tb-badge">{guest.kuota} orang</span>
          </motion.div>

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

          <motion.div className="tb-route" variants={muncul}>
            <div>
              <div className="tb-route-kode"><KodeBerputar teks={kodeSesi(sesi1?.nama)} /></div>
              <div className="tb-route-kota">{sesi1?.nama || 'Akad'}</div>
              <div className="tb-route-ket">(Pemberangkatan)</div>
            </div>
            <div className="tb-route-garis" aria-hidden>
              <motion.span
                className="tb-route-dash"
                initial={kurangi ? undefined : { scaleX: 0 }}
                animate={kurangi ? undefined : { scaleX: 1 }}
                transition={{ duration: 1.1, delay: 0.5, ease: [0.2, 0, 0, 1] }}
                style={{ transformOrigin: 'left center' }}
              />
              <motion.span
                animate={kurangi ? undefined : { y: [0, -3, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                style={{ display: 'inline-flex', color: 'var(--tb-primary-container)' }}
              >
                <IkonPesawat size={15} />
              </motion.span>
              <motion.span
                className="tb-route-dash"
                initial={kurangi ? undefined : { scaleX: 0 }}
                animate={kurangi ? undefined : { scaleX: 1 }}
                transition={{ duration: 1.1, delay: 0.5, ease: [0.2, 0, 0, 1] }}
                style={{ transformOrigin: 'right center' }}
              />
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="tb-route-kode"><KodeBerputar teks={kodeSesi(sesi2?.nama)} /></div>
              <div className="tb-route-kota">{sesi2?.nama || 'Resepsi'}</div>
              <div className="tb-route-ket">(Tujuan: Menikah)</div>
            </div>
          </motion.div>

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
                <div className="tb-info-sub">Kuala Tungkal, Tanjab Barat</div>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div className="tb-strip" variants={muncul}>
          <div>
            <div className="tb-strip-label">Seat</div>
            <div className="tb-strip-nilai">{guest.kategori || 'VIP'}</div>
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
            <div className="tb-strip-nilai">Jamuan Makan</div>
          </div>
        </motion.div>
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
            {hadir && guest.qrToken ? (
              <img src={urlQr ?? `/u/${token}/qr`} alt={`QR boarding pass ${guest.nama}`} width={148} height={148} />
            ) : (
              <svg width="148" height="148" viewBox="0 0 36 36" fill="currentColor" aria-label="QR muncul setelah konfirmasi hadir" style={{ color: 'var(--tb-muted)' }}>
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
            {hadir ? 'Scan saat masuk' : 'Scan RSVP'}
          </span>
          <span className="tb-serial">{hadir ? `PASS ${guest.nama.slice(0, 3).toUpperCase()}-${guest.kuota}` : 'Belum konfirmasi'}</span>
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
        </div>
      </motion.aside>
    </motion.div>
  );
}
