'use client';

import { motion, useReducedMotion, type Variants } from 'motion/react';
import type { Acara, Sesi } from '@/lib/undangan';

type Props = {
  token: string;
  guest: { nama: string; kategori: string; kuota: number; qrToken: string | null };
  acara: Acara;
  sesi: Sesi[];
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  statusRsvp?: string;
  kadaluarsa: boolean;
  hadir: boolean;
  waktu: Record<string, string>;
  batasTeks: string | null;
};

const IkonPesawat = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M2 16l20-6-4 6 2 4-3-1-3 2-2-4-10-1z" />
  </svg>
);

const IkonKalender = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M8 3v4M16 3v4M3 11h18" />
  </svg>
);

const IkonJam = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
  </svg>
);

const IkonPin = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path d="M12 21s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.4" />
  </svg>
);

const IkonOrang = ({ rose = false }: { rose?: boolean }) => (
  <svg className={rose ? 'tb-ikon tb-ikon-rose' : 'tb-ikon'} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6" />
  </svg>
);

const IkonBank = () => (
  <svg className="tb-ikon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden>
    <path d="M3 10l9-6 9 6" /><path d="M5 10v9M9 10v9M15 10v9M19 10v9M3 21h18" />
  </svg>
);

export default function TemaBiru(props: Props) {
  const { token, guest, acara, sesi, rsvp, statusRsvp, kadaluarsa, hadir, waktu, batasTeks } = props;
  const kurangi = useReducedMotion();

  const muncul: Variants = kurangi
    ? { tampil: { opacity: 1, y: 0 } }
    : {
        sembunyi: { opacity: 0, y: 22 },
        tampil: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.2, 0, 0, 1] } },
      };

  const wadah: Variants = kurangi
    ? {}
    : { tampil: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } };

  const nama = [acara.nama1, acara.nama2].filter(Boolean).join(' & ') || 'Undangan Pernikahan';
  const sesi1 = sesi[0];
  const sesi2 = sesi[1];

  const kodeSesi = (nama?: string) => {
    const n = (nama || '').toLowerCase();
    if (n.includes('akad')) return 'AKD';
    if (n.includes('resepsi')) return 'RSP';
    return (nama || '—').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || '—';
  };

  return (
    <main className="tb">
      <p className="tb-hint">Pratinjau HP · buka di HP untuk pengalaman penuh</p>
      <div className="tb-sheet">
        {/* ---------- Tiket utama (halaman depan) ---------- */}
        <motion.section className="tb-ticket" variants={wadah} initial="sembunyi" animate="tampil">
          <div className="tb-main">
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

              <motion.div className="tb-route" variants={muncul}>
                <div>
                  <div className="tb-route-kode">{kodeSesi(sesi1?.nama)}</div>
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
                  <div className="tb-route-kode">{kodeSesi(sesi2?.nama)}</div>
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
              <motion.div
                variants={muncul}
                style={{ textAlign: 'center', color: 'var(--tb-muted)', fontSize: 10.5, letterSpacing: '0.08em' }}
                animate={kurangi ? undefined : { y: [0, 3, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                GULIR KE BAWAH UNTUK DETAIL &amp; RSVP
              </motion.div>
            </motion.div>
          </div>

          {/* Stub */}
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
                  <img src={`/u/${token}/qr`} alt={`QR boarding pass ${guest.nama}`} width={148} height={148} />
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
              <motion.a
                href="#rsvp"
                className="tb-tombol tb-tombol-isi tb-tombol-blok"
                whileHover={kurangi ? undefined : { y: -1 }}
                whileTap={kurangi ? undefined : { scale: 0.97 }}
                style={{ marginTop: 4 }}
              >
                {hadir ? 'Ubah konfirmasi' : 'Konfirmasi kehadiran'}
              </motion.a>
            </div>
          </motion.aside>
        </motion.section>

        {/* ---------- Pratinjau & profil mempelai ---------- */}
        {(acara.quoteTeks || acara.mempelai1.nama || acara.mempelai2.nama) && (
          <motion.section
            className="tb-seksi"
            variants={muncul}
            initial="sembunyi"
            whileInView="tampil"
            viewport={{ once: true, margin: '-40px' }}
          >
            <div className="tb-band">
              <span className="tb-band-title"><IkonKalender /> Itinerary &amp; Profil</span>
              <span className="tb-band-meta">KTL ✈ MRT</span>
            </div>
            <div className="tb-seksi-isi">
              {acara.quoteTeks && (
                <div className="tb-kutip">
                  <span style={{ color: 'var(--tb-primary)', fontSize: 22, lineHeight: 1 }} aria-hidden>“</span>
                  <div>
                    <p className="tb-kutip-teks">{acara.quoteTeks}</p>
                    {acara.quoteSumber && <span className="tb-kutip-sumber">— {acara.quoteSumber}</span>}
                  </div>
                </div>
              )}

              <div className="tb-dua">
                <div className="tb-kartu">
                  <IkonOrang />
                  <div>
                    <div className="tb-info-label">Mempelai Pria</div>
                    <div className="tb-info-nilai">{acara.mempelai1.nama || acara.nama1}</div>
                    {acara.mempelai1.ortu && <div className="tb-info-sub">{acara.mempelai1.ortu}</div>}
                    {acara.mempelai1.ig && <div className="tb-info-sub">{acara.mempelai1.ig}</div>}
                  </div>
                </div>
                <div className="tb-kartu">
                  <IkonOrang rose />
                  <div>
                    <div className="tb-info-label">Mempelai Wanita</div>
                    <div className="tb-info-nilai">{acara.mempelai2.nama || acara.nama2}</div>
                    {acara.mempelai2.ortu && <div className="tb-info-sub">{acara.mempelai2.ortu}</div>}
                    {acara.mempelai2.ig && <div className="tb-info-sub">{acara.mempelai2.ig}</div>}
                  </div>
                </div>
              </div>

              <div className="tb-dua">
                {sesi.map((s) => (
                  <div className="tb-kartu" key={s.id}>
                    <IkonJam />
                    <div>
                      <div className="tb-info-label">{s.nama}</div>
                      <div className="tb-info-nilai">{waktu[s.id]}</div>
                      {s.lokasi && <div className="tb-info-sub">{s.lokasi}</div>}
                    </div>
                  </div>
                ))}
              </div>

              {acara.dresscode && (
                <p className="tb-teks">
                  Dress code: <strong style={{ color: 'var(--tb-ink)' }}>{acara.dresscode}</strong>
                </p>
              )}

              {(acara.mapsUrl || acara.liveUrl) && (
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {acara.mapsUrl && (
                    <motion.a className="tb-tombol" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer" whileTap={kurangi ? undefined : { scale: 0.97 }}>
                      <IkonPin /> Buka Google Maps
                    </motion.a>
                  )}
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* ---------- Flight log: kisah & galeri ---------- */}
        {(acara.kisah.length > 0 || acara.galeri.length > 0) && (
          <motion.section className="tb-seksi" variants={muncul} initial="sembunyi" whileInView="tampil" viewport={{ once: true, margin: '-40px' }}>
            <div className="tb-band">
              <span className="tb-band-title">Flight Log · Kisah Cinta &amp; Galeri</span>
              <span className="tb-band-meta">{acara.kisah[0]?.tahun || ''}{acara.kisah.length > 1 ? ` ✈ ${acara.kisah[acara.kisah.length - 1].tahun}` : ''}</span>
            </div>
            <div className="tb-seksi-isi">
              {acara.kisah.length > 0 && (
                <ol className="tb-timeline">
                  {acara.kisah.map((k, i) => (
                    <motion.li
                      key={`${k.tahun}-${i}`}
                      className="tb-timeline-item"
                      initial={kurangi ? undefined : { opacity: 0, x: -12 }}
                      whileInView={kurangi ? undefined : { opacity: 1, x: 0 }}
                      viewport={{ once: true, margin: '-30px' }}
                      transition={{ duration: 0.45, delay: i * 0.08, ease: [0.2, 0, 0, 1] }}
                    >
                      <span className="tb-timeline-titik" aria-hidden />
                      <div className="tb-timeline-isi">
                        <div className="tb-timeline-tahun">{k.tahun}</div>
                        <div className="tb-info-nilai">{k.judul}</div>
                        {k.teks && <p className="tb-teks" style={{ fontSize: 11.5, marginTop: 2 }}>{k.teks}</p>}
                      </div>
                    </motion.li>
                  ))}
                </ol>
              )}

              {acara.galeri.length > 0 && (
                <div className="tb-galeri">
                  {acara.galeri.map((src, i) => (
                    <figure key={`${src}-${i}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={acara.galeriKeterangan[i] || `Momen ${i + 1}`} loading="lazy" />
                      <figcaption>{acara.galeriKeterangan[i] || `Momen ${i + 1}`}</figcaption>
                    </figure>
                  ))}
                </div>
              )}

              {acara.quotePenutup && (
                <p className="tb-display" style={{ fontStyle: 'italic', fontSize: 17, color: 'var(--tb-primary)', margin: 0, textAlign: 'center' }}>
                  “{acara.quotePenutup}”
                </p>
              )}
            </div>
          </motion.section>
        )}

        {/* ---------- Lokasi, protokol & turut mengundang ---------- */}
        <motion.section className="tb-seksi" variants={muncul} initial="sembunyi" whileInView="tampil" viewport={{ once: true, margin: '-40px' }}>
          <div className="tb-band">
            <span className="tb-band-title">Panduan Lokasi, Protokol &amp; Turut Mengundang</span>
            <span className="tb-band-meta">GATE KTL</span>
          </div>
          <div className="tb-seksi-isi">
            <div className="tb-kartu" style={{ flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span className="tb-info-label">Lokasi Acara &amp; Akses Gate</span>
                <IkonPin />
              </div>
              {sesi.map((s) => (
                <p key={s.id} className="tb-teks" style={{ fontSize: 12 }}>
                  <strong style={{ color: 'var(--tb-ink)' }}>{s.nama}:</strong> {s.lokasi || 'menyusul'}
                </p>
              ))}
              {acara.mapsUrl && (
                <motion.a className="tb-tombol tb-tombol-isi" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer" whileTap={kurangi ? undefined : { scale: 0.97 }} style={{ alignSelf: 'flex-start', marginTop: 4 }}>
                  <IkonPin /> Buka Rute Google Maps
                </motion.a>
              )}
            </div>

            {acara.protokol && (
              <div className="tb-kartu">
                <IkonOrang />
                <div>
                  <div className="tb-info-label">Catatan &amp; Protokol Tamu</div>
                  <p className="tb-teks" style={{ fontSize: 12 }}>{acara.protokol}</p>
                </div>
              </div>
            )}

            {acara.turut.length > 0 && (
              <div className="tb-kartu" style={{ flexDirection: 'column', gap: 6 }}>
                <div className="tb-info-label">Turut Mengundang</div>
                <ul className="tb-turut">
                  {acara.turut.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            )}

            {acara.liveUrl && (
              <motion.div className="tb-kartu tb-media" whileHover={kurangi ? undefined : { y: -2 }} style={{ alignItems: 'center' }}>
                <div>
                  <div className="tb-info-label">Live Flight</div>
                  <div className="tb-info-nilai">Siaran langsung akad</div>
                  <p className="tb-teks" style={{ fontSize: 11.5 }}>Bagi yang berhalangan hadir, silakan bergabung lewat YouTube.</p>
                </div>
                <motion.a className="tb-tombol tb-tombol-isi" href={acara.liveUrl} target="_blank" rel="noopener noreferrer" whileTap={kurangi ? undefined : { scale: 0.97 }}>
                  Tonton Live
                </motion.a>
              </motion.div>
            )}

            {acara.parkir && (
              <p className="tb-teks" style={{ fontSize: 11.5 }}>{acara.parkir}</p>
            )}
          </div>
        </motion.section>

        {/* ---------- Amplop digital ---------- */}
        {(acara.rekening || acara.kadoAlamat) && (
          <motion.section className="tb-seksi" variants={muncul} initial="sembunyi" whileInView="tampil" viewport={{ once: true, margin: '-40px' }}>
            <div className="tb-band">
              <span className="tb-band-title"><IkonBank /> Amplop Digital</span>
              <span className="tb-band-meta">TANDA KASIH</span>
            </div>
            <div className="tb-seksi-isi">
              {acara.rekening && (acara.rekening.bank || acara.rekening.nomor) && (
                <div className="tb-rekening">
                  <div className="tb-info-label">Transfer Bank</div>
                  <div className="tb-info-nilai">{acara.rekening.bank}</div>
                  <div className="tb-rekening-nomor">{acara.rekening.nomor}</div>
                  {acara.rekening.atasNama && <div className="tb-info-sub">a.n. {acara.rekening.atasNama}</div>}
                </div>
              )}
              {acara.kadoAlamat && (
                <div className="tb-kartu">
                  <IkonPin />
                  <div>
                    <div className="tb-info-label">Kirim Kado Fisik</div>
                    <div className="tb-info-sub">{acara.kadoAlamat}</div>
                  </div>
                </div>
              )}
              <p className="tb-teks">Kehadiran dan doa restu Anda adalah hadiah terindah bagi kami.</p>
            </div>
          </motion.section>
        )}

        {/* ---------- RSVP & tiket ---------- */}
        <motion.section
          id="rsvp"
          className="tb-seksi"
          variants={muncul}
          initial="sembunyi"
          whileInView="tampil"
          viewport={{ once: true, margin: '-40px' }}
          style={{ scrollMarginTop: 12 }}
        >
          <div className="tb-band">
            <span className="tb-band-title">Check-in &amp; Konfirmasi RSVP</span>
            <span className="tb-badge" style={{ background: 'var(--tb-primary)', color: '#fff' }}>{guest.kategori || 'VIP'}</span>
          </div>
          <div className="tb-seksi-isi">
            {statusRsvp === 'ok' && <div className="tb-pesan-ok">RSVP tersimpan. Terima kasih!</div>}
            {statusRsvp && statusRsvp !== 'ok' && <div className="tb-pesan-err">{decodeURIComponent(statusRsvp)}</div>}

            {!kadaluarsa ? (
              <form action="/api/rsvp" method="post">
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
                  className="tb-tombol tb-tombol-isi tb-tombol-blok"
                  whileHover={kurangi ? undefined : { y: -1 }}
                  whileTap={kurangi ? undefined : { scale: 0.98 }}
                  style={{ padding: '13px 16px', fontSize: 13 }}
                >
                  Kirim konfirmasi
                </motion.button>
                {batasTeks && <p className="tb-teks" style={{ marginTop: 8 }}>Bisa diubah sampai {batasTeks}.</p>}
              </form>
            ) : (
              <div className="tb-pesan-err" style={{ background: '#fcecc8', borderColor: '#f0dca6', color: '#8a6109' }}>
                Batas ubah RSVP sudah lewat. Hubungi panitia untuk perubahan.
              </div>
            )}

            {hadir && guest.qrToken && (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', background: 'var(--tb-low)', border: '1px solid var(--tb-secondary-container)', borderRadius: 14, padding: 12 }}>
                <div className="tb-qr" style={{ padding: 6 }}>
                  <img src={`/u/${token}/qr`} alt={`QR boarding pass ${guest.nama}`} width={96} height={96} style={{ width: 96, height: 96 }} />
                </div>
                <div>
                  <div className="tb-info-label">Boarding pass</div>
                  <div className="tb-info-nilai">Tunjukkan QR ini di meja registrasi.</div>
                  <div className="tb-info-sub">Satu tamu hanya bisa check-in sekali per sesi.</div>
                </div>
              </div>
            )}

            <p className="tb-teks" style={{ fontSize: 11 }}>
              Data kamu dipakai hanya untuk undangan dan check-in, dan bisa diminta dihapus ke panitia.
            </p>
          </div>
        </motion.section>

        <footer className="tb-kaki">
          Nusainvite · <a href="/privasi">Kebijakan privasi</a>
        </footer>
      </div>
    </main>
  );
}
