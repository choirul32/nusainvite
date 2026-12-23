'use client';

import { IkonPesawatIsi } from './ikon';
import { KodeBerputar } from './animasi';
import QrContoh from './ikon-qr';
import { pisahWaktu } from './teks';
import type { LayarProps } from './tipe';

/* Layar 1: boarding pass pribadi. Panel poster, badan tiket, dan potongan ber-QR.
   Setelah RSVP hadir, cap jatuh di badan tiket dan penutup QR terkelupas. */
export default function LayarTiket({ v, aktif }: LayarProps) {
  const { acara, guest, nama, kode1, kode2, penerbangan, sesi, waktu, hadir, urlQr, foto, capKe, pratinjau, kadaluarsa, keHalaman } = v;
  const tampilSesi = sesi.slice(0, 2);
  const sisaSesi = sesi.length - tampilSesi.length;
  const adaQr = Boolean(guest.qrToken && urlQr);

  return (
    <article className={`lv-tiket${hadir ? ' lv-ada-cap' : ''}${capKe > 0 ? ' lv-baru-cap' : ''}`}>
      <div className="lv-poster">
        <img src={foto.sampul ?? '/boarding-pass/gambar/senja.webp'} alt={foto.sampul ? `Foto ${nama}` : ''} />
        <span className="lv-poster-teks">Love<br />Airlines</span>
      </div>

      <div className="lv-badan">
        <header className="lv-pita">
          <span><IkonPesawatIsi size={16} /> Boarding Pass</span>
          <span>{penerbangan}</span>
        </header>

        <div className="lv-badan-isi">
          <div className="lv-baris-tamu">
            <div>
              <span className="lv-label">Passenger</span>
              <strong className="lv-nama-tamu">{guest.nama || 'Tamu undangan'}</strong>
            </div>
            <div>
              <span className="lv-label">Seat</span>
              <strong className="lv-ketik">{guest.nomorMeja || guest.kategori || 'Bebas'}</strong>
            </div>
            {guest.nama && (
              <div>
                <span className="lv-label">Pax</span>
                <strong className="lv-ketik">{guest.kuota} orang</strong>
              </div>
            )}
          </div>

          <h1 className="lv-rute" aria-label={`${acara.tagline || 'Undangan pernikahan'}: ${nama}`}>
            <span className="lv-rute-kota">
              <b><KodeBerputar teks={kode1} jalan={aktif} /></b>
              <small aria-hidden>{acara.nama1 || acara.mempelai1.nama}</small>
            </span>
            <span className="lv-rute-garis" aria-hidden>
              <i className="lv-rute-hati">♥</i>
              <i className="lv-rute-pesawat"><IkonPesawatIsi size={24} /></i>
            </span>
            <span className="lv-rute-kota">
              <b><KodeBerputar teks={kode2} jalan={aktif} /></b>
              <small aria-hidden>{acara.nama2 || acara.mempelai2.nama}</small>
            </span>
          </h1>

          <div className="lv-jadwal-mini">
            {tampilSesi.length === 0 && <p className="lv-teks">Jadwal acara menyusul.</p>}
            {tampilSesi.map((s) => {
              const w = pisahWaktu(waktu[s.id]);
              return (
                <dl key={s.id}>
                  <div><dt className="lv-label">Flight</dt><dd>{s.nama}</dd></div>
                  <div><dt className="lv-label">Date</dt><dd>{w.tanggal}</dd></div>
                  <div><dt className="lv-label">Boarding</dt><dd className="lv-ketik lv-jam">{w.jam}</dd></div>
                  <div><dt className="lv-label">Gate</dt><dd>{s.lokasi || 'Menyusul'}</dd></div>
                </dl>
              );
            })}
          </div>
        </div>

        <footer className="lv-kaki-tiket">
          <span><span className="lv-label">Baggage</span> Doa &amp; restu</span>
          <span><span className="lv-label">In-flight</span> {acara.inFlight || 'Jamuan makan'}</span>
          {sisaSesi > 0 && (
            <button type="button" className="lv-tautan" onClick={() => keHalaman('jadwal')}>+{sisaSesi} acara lagi</button>
          )}
        </footer>

        {hadir && <span className="lv-cap" key={capKe} aria-hidden>Confirmed</span>}
      </div>

      <aside className="lv-potongan">
        <header className="lv-pita"><span>Check-in</span></header>
        <div className="lv-potongan-isi">
          <div className="lv-qr">
            {hadir && adaQr && <img src={urlQr!} alt={`QR check-in ${guest.nama}`} />}
            {hadir && !adaQr && (pratinjau ? <QrContoh /> : <span className="lv-teks">Menyiapkan QR…</span>)}
            {!hadir && <span className="lv-qr-tutup"><IkonPesawatIsi size={34} /><span>{guest.nama ? 'QR terbuka setelah kamu konfirmasi hadir' : 'QR hanya untuk tautan pribadi'}</span></span>}
            {hadir && capKe > 0 && <span className="lv-qr-tutup lv-qr-kelupas" key={capKe} aria-hidden><IkonPesawatIsi size={34} /></span>}
          </div>
          {guest.nama ? (
            <>
              {hadir && <span className="lv-label">Tunjukkan saat masuk</span>}
              <button type="button" className={`lv-tombol${hadir ? '' : ' lv-tombol-isi'}`} onClick={() => keHalaman('rsvp')}>
                {hadir ? (kadaluarsa && !pratinjau ? 'Lihat RSVP' : 'Ubah RSVP') : 'Konfirmasi hadir'}
              </button>
            </>
          ) : (
            <p className="lv-teks">Minta tautan pribadi ke tuan rumah untuk RSVP.</p>
          )}
        </div>
      </aside>
    </article>
  );
}
