import { motion } from 'motion/react';
import { IkonKalender, IkonJam, IkonOrang, IkonPesawat, IkonPin, unduhKalender } from './ikon';
import { namaMempelai } from './teks';
import type { Konteks } from './tipe';

/* Layar 2 (profil & itinerary) dan layar 3 (kisah & galeri) — dua komponen terpisah
   supaya masing-masing bisa muncul sendiri sesuai isi undangan. */

export function LayarProfil({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, nama, sesi, waktu, urlFoto, muncul, kodeSesi } = v;

  /* Kode rute mengikuti nama sesi sungguhan (AKD/RSP), bukan kode contoh dari desain.
     Satu sesi cukup satu kode — "RSP ✈ RSP" hanya bising. */
  const rute = sesi.length === 0
    ? null
    : sesi.length === 1
      ? kodeSesi(sesi[0].nama)
      : `${kodeSesi(sesi[0].nama)} ✈ ${kodeSesi(sesi[1].nama)}`;

  return (
      <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
        <div className="tb-band">
          <span className="tb-band-title"><IkonKalender /> Itinerary &amp; Profil</span>
          {rute && <span className="tb-band-meta">{rute}</span>}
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
              {acara.fotoMempelai1 ? <img className="tb-profil-foto" src={urlFoto('m1')} alt={`Foto ${namaMempelai(acara, 1)}`} loading="lazy" /> : <IkonOrang />}
              <div>
                <div className="tb-info-label">Mempelai Pertama</div>
                <div className="tb-info-nilai">{namaMempelai(acara, 1)}</div>
                {acara.mempelai1.ortu && <div className="tb-info-sub">{acara.mempelai1.ortu}</div>}
                {acara.mempelai1.ig && <div className="tb-info-sub">{acara.mempelai1.ig}</div>}
              </div>
            </div>
            <div className="tb-kartu">
              {acara.fotoMempelai2 ? <img className="tb-profil-foto" src={urlFoto('m2')} alt={`Foto ${namaMempelai(acara, 2)}`} loading="lazy" /> : <IkonOrang rose />}
              <div>
                <div className="tb-info-label">Mempelai Kedua</div>
                <div className="tb-info-nilai">{namaMempelai(acara, 2)}</div>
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

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {acara.mapsUrl && (
              <a className="tb-tombol" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer">
                <IkonPin /> Buka Google Maps
              </a>
            )}
            {sesi.length > 0 && (
              <button type="button" className="tb-tombol" onClick={() => unduhKalender(nama, sesi)}>
                <IkonKalender /> Simpan ke kalender
              </button>
            )}
          </div>
        </div>
      </motion.div>
  );
}

export function LayarKisah({ v, aktif }: { v: Konteks; aktif: boolean }) {
  const { acara, urlFoto, muncul, setFoto } = v;

  return (
    <>
      <motion.div className="tb-seksi" variants={muncul} initial="sembunyi" animate={aktif ? 'tampil' : 'sembunyi'}>
        <div className="tb-band">
          <span className="tb-band-title"><IkonPesawat size={13} /> Flight Log · Kisah Cinta</span>
          <span className="tb-band-meta">PASSPORT &amp; POSTCARDS</span>
        </div>
        <div className="tb-seksi-isi">
          {acara.kisah.length > 0 && (
            <ol className={`tb-paspor${aktif ? ' tbx-paspor-aktif' : ''}`}>
              {acara.kisah.map((k, i) => (
                <li
                  key={`${k.tahun}-${i}`}
                  className="tb-paspor-kartu"
                  style={{
                    '--putar': `${[-0.8, 0.7, -0.5, 0.9][i % 4]}deg`,
                    '--tunda': `${i * 90}ms`,
                  } as React.CSSProperties}
                >
                  <span className="tb-paspor-gate">{k.tahun || '—'}</span>
                  <div className="tb-paspor-isi">
                    <div className="tb-paspor-label"><IkonPesawat size={11} /> Boarding note {String(i + 1).padStart(2, '0')}</div>
                    <div className="tb-info-nilai">{k.judul}</div>
                    {k.teks && <p className="tb-teks" style={{ fontSize: 11.5, marginTop: 2 }}>{k.teks}</p>}
                    <span className="tb-paspor-stempel" aria-hidden>APPROVED</span>
                  </div>
                </li>
              ))}
            </ol>
          )}

          {acara.galeri.length > 0 && (
            <div className={`tb-kartupos${aktif ? ' tbx-paspor-aktif' : ''}`}>
              {acara.galeri.map((src, i) => (
                <figure
                  key={`${src}-${i}`}
                  style={{
                    '--putar': `${[-1.6, 1.2, -0.9, 1.5, -1.2, 0.8][i % 6]}deg`,
                    '--tunda': `${i * 70}ms`,
                  } as React.CSSProperties}
                >
                  <button
                    type="button"
                    className="tb-foto"
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setFoto(i, { x: r.x, y: r.y, width: r.width, height: r.height });
                    }}
                    aria-label={`Perbesar: ${acara.galeriKeterangan[i] || `Momen ${i + 1}`}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={urlFoto(i)} alt={acara.galeriKeterangan[i] || `Momen ${i + 1}`} loading="lazy" decoding="async" />
                  </button>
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
      </motion.div>
    </>
  );
}
