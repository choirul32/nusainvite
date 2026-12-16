import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { Kepala, Kartu } from './hias';

export function Galeri({ p }: { p: UndanganProps }) {
  const ket = p.acara.galeriKeterangan ?? [];
  return (
    <Kartu>
      <Kepala judul="Galeri" />
      <div className="jw-galeri">
        {(p.acara.galeri ?? []).map((_, i) => (
          <figure key={i} className="jw-foto">
            <img src={p.tautan.foto('galeri', i)} alt={ket[i] || `Foto ${i + 1}`} loading="lazy" />
            {ket[i] ? <figcaption className="jw-label">{ket[i]}</figcaption> : null}
          </figure>
        ))}
      </div>
    </Kartu>
  );
}

export function Amplop({ p }: { p: UndanganProps }) {
  const r = p.acara.rekening;
  return (
    <Kartu>
      <Kepala judul="Tanda Kasih" sub="Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:" />
      {r?.nomor ? (
        <div className="jw-rek">
          <div className="jw-label">{r.bank}</div>
          <div className="jw-rek-nomor">{r.nomor}</div>
          <p className="jw-teks">a.n. {r.atasNama || '—'}</p>
        </div>
      ) : null}
      {p.acara.qrisPath ? (
        <div className="jw-qris">
          <div className="jw-label">QRIS</div>
          <img src={p.tautan.foto('qris')} alt="Kode QRIS" loading="lazy" />
        </div>
      ) : null}
      {p.acara.kadoAlamat ? (
        <div className="jw-catatan">
          <div className="jw-label">Alamat kirim kado</div>
          <p className="jw-teks">{p.acara.kadoAlamat}</p>
        </div>
      ) : null}
    </Kartu>
  );
}

export function Rsvp({ p }: { p: UndanganProps }) {
  const aksi = p.aksiRsvp;
  return (
    <Kartu>
      <Kepala
        judul="Konfirmasi Kehadiran"
        sub={p.batasRsvpTeks ? `Mohon jawaban sebelum ${p.batasRsvpTeks}.` : 'Mohon kabari kami kehadiran Anda.'}
      />
      {p.statusRsvp ? (
        <p className={`jw-pesan ${p.statusRsvp === 'ok' ? 'jw-pesan-ok' : 'jw-pesan-err'}`} role="status">
          {p.statusRsvp === 'ok' ? 'Matur nuwun, jawaban Anda tersimpan.' : p.statusRsvp}
        </p>
      ) : null}

      {!p.bisaRsvp || !aksi ? (
        <p className="jw-teks jw-tengah">
          {p.tamu
            ? 'Batas perubahan jawaban sudah lewat. Hubungi tuan rumah untuk perubahan.'
            : 'Konfirmasi hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
        </p>
      ) : (
        <form action={aksi.aksi} method="post">
          <input type="hidden" name="token" value={aksi.kunci} />
          {p.sesi.map((s) => (
            <fieldset key={s.id} className="jw-fieldset">
              <legend className="jw-label">{s.nama}</legend>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <div className="jw-pilihan">
                <label><input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={s.jawaban?.status === 'hadir'} /> Hadir</label>
                <label><input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={s.jawaban?.status === 'tidak'} /> Tidak bisa</label>
              </div>
              <label className="jw-label" htmlFor={`jumlah_${s.id}`}>Jumlah orang</label>
              <select id={`jumlah_${s.id}`} className="jw-isian" name={`jumlah_${s.id}`} defaultValue={String(s.jawaban?.jumlah ?? Math.min(2, p.tamu?.kuota ?? 1))}>
                {Array.from({ length: Math.max(1, p.tamu?.kuota ?? 1) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} orang</option>
                ))}
              </select>
            </fieldset>
          ))}
          <button type="submit" className="jw-tombol jw-tombol-utama">Kirim jawaban</button>
        </form>
      )}

      {p.tamu?.qrUrl ? (
        <div className="jw-qr">
          <div className="jw-label">Tunjukkan saat masuk</div>
          <img src={p.tamu.qrUrl} alt="Kode QR tamu" width={140} height={140} />
        </div>
      ) : null}
    </Kartu>
  );
}

export function Ucapan({ p }: { p: UndanganProps }) {
  const aksi = p.aksiUcapan;
  return (
    <Kartu>
      <Kepala
        judul="Ucapan & Doa"
        sub={p.ucapan.length > 0 ? `${p.ucapan.length} ucapan dari tamu lain.` : 'Jadilah yang pertama menulis ucapan.'}
      />

      {p.statusUcapan ? (
        <p className={`jw-pesan ${p.statusUcapan === 'ok' ? 'jw-pesan-ok' : 'jw-pesan-err'}`} role="status">
          {p.statusUcapan === 'ok' ? 'Ucapan terkirim. Matur nuwun.' : p.statusUcapan}
        </p>
      ) : null}

      {aksi && p.tamu ? (
        <form action={aksi.aksi} method="post" className="jw-form-ucapan">
          <input type="hidden" name="token" value={aksi.kunci} />
          {p.tautan.slug ? <input type="hidden" name="slug" value={p.tautan.slug} /> : null}
          <label htmlFor="pesan-ucapan" className="jw-label">Ucapan Anda</label>
          <textarea
            id="pesan-ucapan"
            name="pesan"
            className="jw-isian"
            rows={3}
            maxLength={500}
            required
            placeholder={`Tulis ucapan untuk ${p.acara.nama1} & ${p.acara.nama2}…`}
          />
          <div className="jw-form-baris">
            <button type="submit" className="jw-tombol jw-tombol-utama jw-tombol-pas">Kirim ucapan</button>
            <span className="jw-sebagai">Sebagai {p.tamu.nama}</span>
          </div>
        </form>
      ) : (
        <p className="jw-teks jw-tengah">Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.</p>
      )}

      <div className="jw-ucapan">
        {p.ucapan.map((u) => (
          <div className="jw-ucapan-item" key={u.id}>
            <div className="jw-ucapan-kepala">
              <strong>{u.nama}</strong>
              <span className="jw-label">{u.waktu}</span>
            </div>
            <p className="jw-teks">{u.pesan}</p>
          </div>
        ))}
      </div>
      {p.acara.quotePenutup ? <p className="jw-penutup">{p.acara.quotePenutup}</p> : null}
      <p className="jw-salam">Matur nuwun · {p.acara.nama1} &amp; {p.acara.nama2}</p>
    </Kartu>
  );
}
