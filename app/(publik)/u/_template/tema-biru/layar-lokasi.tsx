'use client';

import { motion } from 'motion/react';
import { IkonPin, IkonOrang, IkonBank } from './ikon';
import type { Konteks } from './tipe';

/* Layar 4: lokasi & protokol. */
export default function LayarLokasi({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, sesi, muncul } = v;

  return (
    <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
      <div className="tb-band">
        <span className="tb-band-title">Panduan Lokasi &amp; Protokol</span>
        <span className="tb-band-meta">{sesi.length} sesi</span>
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
            <a className="tb-tombol tb-tombol-isi" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start', marginTop: 4 }}>
              <IkonPin /> Buka Rute Google Maps
            </a>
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
          <div className="tb-kartu tb-media">
            <div>
              <div className="tb-info-label">Live Flight</div>
              <div className="tb-info-nilai">Siaran langsung akad</div>
              <p className="tb-teks" style={{ fontSize: 11.5 }}>Bagi yang berhalangan hadir, silakan bergabung lewat YouTube.</p>
            </div>
            <a className="tb-tombol tb-tombol-isi" href={acara.liveUrl} target="_blank" rel="noopener noreferrer">
              Tonton Live
            </a>
          </div>
        )}

        {acara.parkir && <p className="tb-teks" style={{ fontSize: 11.5 }}>{acara.parkir}</p>}
      </div>
    </motion.div>
  );
}

/* Layar 5: amplop digital (rekening & kado fisik). */
export function LayarAmplop({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, muncul, salinRekening, tersalin, urlFoto } = v;

  return (
    <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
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
            <button type="button" className="tb-tombol tb-salin" onClick={() => salinRekening(acara.rekening!.nomor)}>
              {tersalin ? '✓ Tersalin' : 'Salin nomor'}
            </button>
            {acara.rekening.atasNama && <div className="tb-info-sub">a.n. {acara.rekening.atasNama}</div>}
          </div>
        )}
        {acara.qrisPath && (
          <div className="tb-qris">
            <div className="tb-info-label">QRIS</div>
            <img src={urlFoto('qris')} alt="Kode QRIS untuk transfer" loading="lazy" />
            <div className="tb-info-sub">Pindai dengan aplikasi bank atau e-wallet.</div>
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
    </motion.div>
  );
}
