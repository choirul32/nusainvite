import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { Kepala, Kartu } from './hias';
import Form from './form';
import Salin from './salin';

export function Galeri({ p }: { p: UndanganProps }) {
  const ket = p.acara.galeriKeterangan ?? [];
  return (
    <Kartu warna="biru">
      <Kepala judul="Galeri" />
      <div className="ca-galeri">
        {(p.acara.galeri ?? []).map((_, i) => (
          <figure key={i} className="ca-foto">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.tautan.foto('galeri', i)} alt={ket[i] || `Foto ${i + 1}`} loading="lazy" />
            {ket[i] ? <figcaption className="ca-label">{ket[i]}</figcaption> : null}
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
      <Kepala judul="Tanda Kasih" sub="Doa restu Anda sudah lebih dari cukup. Bila ingin memberi tanda kasih, dapat melalui:" />
      {r?.nomor ? (
        <div className="ca-rek">
          <div className="ca-label">{r.bank}</div>
          <div className="ca-rek-nomor">{r.nomor}</div>
          <p className="ca-teks">a.n. {r.atasNama || '—'}</p>
          <Salin teks={r.nomor.replace(/\s+/g, '')} label="Salin nomor" />
        </div>
      ) : null}
      {p.acara.qrisPath ? (
        <div className="ca-qris">
          <div className="ca-label">QRIS</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.tautan.foto('qris')} alt="Kode QRIS" loading="lazy" />
        </div>
      ) : null}
      {p.acara.kadoAlamat ? (
        <div className="ca-rek">
          <div className="ca-label">Alamat kirim kado</div>
          <p className="ca-teks">{p.acara.kadoAlamat}</p>
          <Salin teks={p.acara.kadoAlamat} label="Salin alamat" />
        </div>
      ) : null}
    </Kartu>
  );
}

export function Rsvp({ p }: { p: UndanganProps }) {
  const aksi = p.aksiRsvp;
  return (
    <Kartu warna="sage">
      <Kepala
        judul="Konfirmasi Kehadiran"
        sub={p.batasRsvpTeks ? `Mohon kabari kami sebelum ${p.batasRsvpTeks}.` : 'Mohon kabari kami kehadiran Anda.'}
      />
      {p.statusRsvp ? (
        <p className={`ca-pesan ${p.statusRsvp === 'ok' ? 'ca-pesan-ok' : 'ca-pesan-err'}`} role="status">
          {p.statusRsvp === 'ok' ? 'Terima kasih, jawaban Anda tersimpan.' : p.statusRsvp}
        </p>
      ) : null}

      {!(p.bisaRsvp && aksi) && !p.pratinjau ? (
        <p className="ca-teks ca-tengah">
          {p.tamu
            ? 'Batas perubahan jawaban sudah lewat. Hubungi tuan rumah untuk perubahan.'
            : 'Konfirmasi hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
        </p>
      ) : (
        <Form aksi={aksi?.aksi ?? null}>
          <input type="hidden" name="token" value={aksi?.kunci ?? ''} />
          {p.sesi.map((s) => (
            <fieldset key={s.id} className="ca-fieldset">
              <legend className="ca-label">{s.nama}</legend>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <div className="ca-pilihan">
                <label><input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={s.jawaban?.status === 'hadir'} /> Hadir</label>
                <label><input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={s.jawaban?.status === 'tidak'} /> Tidak bisa</label>
              </div>
              <label className="ca-label" htmlFor={`jumlah_${s.id}`}>Jumlah orang</label>
              <select id={`jumlah_${s.id}`} className="ca-isian" name={`jumlah_${s.id}`} defaultValue={String(s.jawaban?.jumlah ?? Math.min(2, p.tamu?.kuota ?? 1))}>
                {Array.from({ length: Math.max(1, p.tamu?.kuota ?? 1) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} orang</option>
                ))}
              </select>
            </fieldset>
          ))}
          <button type="submit" className="ca-tombol ca-tombol-utama">Kirim jawaban</button>
        </Form>
      )}

      {p.tamu?.qrUrl ? (
        <div className="ca-qr">
          <div className="ca-label">Tunjukkan saat masuk</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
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
        <p className={`ca-pesan ${p.statusUcapan === 'ok' ? 'ca-pesan-ok' : 'ca-pesan-err'}`} role="status">
          {p.statusUcapan === 'ok' ? 'Ucapan terkirim. Terima kasih.' : p.statusUcapan}
        </p>
      ) : null}

      {(aksi || p.pratinjau) && p.tamu ? (
        <Form aksi={aksi?.aksi ?? null} kelas="ca-form-ucapan">
          <input type="hidden" name="token" value={aksi?.kunci ?? ''} />
          {p.tautan.slug ? <input type="hidden" name="slug" value={p.tautan.slug} /> : null}
          <label htmlFor="pesan-ucapan" className="ca-label">Ucapan Anda</label>
          <textarea
            id="pesan-ucapan"
            name="pesan"
            className="ca-isian"
            rows={3}
            maxLength={500}
            required
            placeholder={`Tulis ucapan untuk ${p.acara.nama1} & ${p.acara.nama2}…`}
          />
          <div className="ca-form-baris">
            <button type="submit" className="ca-tombol ca-tombol-utama ca-tombol-pas">Kirim ucapan</button>
            <span className="ca-sebagai">Sebagai {p.tamu.nama}</span>
          </div>
        </Form>
      ) : (
        <p className="ca-teks ca-tengah">Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.</p>
      )}

      <div className="ca-ucapan">
        {p.ucapan.map((u) => (
          <div className="ca-ucapan-item" key={u.id}>
            <div className="ca-ucapan-kepala">
              <strong>{u.nama}</strong>
              <span className="ca-label">{u.waktu}</span>
            </div>
            <p className="ca-teks">{u.pesan}</p>
          </div>
        ))}
      </div>
      {p.acara.quotePenutup ? <p className="ca-penutup">{p.acara.quotePenutup}</p> : null}
      <p className="ca-salam">Terima kasih · {p.acara.nama1} &amp; {p.acara.nama2}</p>
    </Kartu>
  );
}
