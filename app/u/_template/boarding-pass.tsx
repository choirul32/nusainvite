import Link from 'next/link';
import type { UndanganProps } from '../../../lib/undangan-props.ts';
import LayarGeser, { type LayarIsi } from './LayarGeser';
import HitungMundur from './HitungMundur';
import { susunLayar, navigasi, teksNomorMeja, sesiTerdekat } from './layar';
import { daftarkanTemplate, type EntriTemplate } from './index';
import './boarding-pass.css';

/* Template 1: Boarding Pass — landscape, satu layar per geseran.
   Komponen server; hanya hitung mundur dan mekanisme geser yang berjalan di klien.
   Tidak ada state tampilan di sini: semua keputusan "layar mana yang tampil" ada di layar.ts
   supaya bisa diuji tanpa JSX. */

function Cover({ p }: { p: UndanganProps }) {
  const meja = teksNomorMeja(p);
  const awal = p.sesi[0];
  return (
    <article className="bp-tiket">
      <div className="bp-eyebrow">BOARDING PASS · {p.acara.tagline || 'UNDANGAN PERNIKAHAN'}</div>
      <h1 className="bp-nama-besar">
        {p.acara.nama1 || 'Mempelai'} <em>&amp;</em> {p.acara.nama2 || 'Mempelai'}
      </h1>
      <p className="bp-sub">
        {p.acara.quoteTeks || 'Kami menantikan kehadiranmu di hari bahagia kami.'}
        {p.acara.quoteSumber ? <><br /><span style={{ fontSize: 11 }}>{p.acara.quoteSumber}</span></> : null}
      </p>

      <div className="bp-rute">
        <span>
          KEPADA
          <br />
          <strong>{p.tamu ? p.tamu.nama.toUpperCase() : 'TAMU UNDANGAN'}</strong>
        </span>
        {p.sesi.length > 0 ? (
          <span>
            {awal.nama.toUpperCase()}
            <br />
            <strong>{awal.waktuTeks}</strong>
          </span>
        ) : null}
        {meja ? <span className="bp-meja">🪑 {meja}</span> : null}
      </div>
    </article>
  );
}

function Mempelai({ p }: { p: UndanganProps }) {
  const orang = [
    { profil: p.acara.mempelai1, foto: p.acara.fotoMempelai1, slot: 'm1', cadangan: p.acara.nama1 },
    { profil: p.acara.mempelai2, foto: p.acara.fotoMempelai2, slot: 'm2', cadangan: p.acara.nama2 },
  ];
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Mempelai</h2>
      <p className="bp-ket">Dengan memohon rahmat dan ridha Allah SWT, kami mengundang Anda.</p>
      <div className="bp-dua">
        {orang.map((o) => (
          <div className="bp-orang" key={o.slot}>
            {o.foto ? <img className="bp-foto" src={p.tautan.foto(o.slot)} alt={`Foto ${o.profil.nama || o.cadangan}`} /> : null}
            <div className="bp-orang-nama">{o.profil.nama || o.cadangan || '—'}</div>
            {o.profil.ortu ? <div className="bp-orang-kecil">{o.profil.ortu}</div> : null}
            {o.profil.ig ? (
              <a
                className="bp-orang-kecil"
                href={`https://instagram.com/${o.profil.ig.replace(/^@/, '')}`}
                style={{ color: '#2C5FA8', textDecoration: 'none', display: 'inline-block', marginTop: 4 }}
              >
                {o.profil.ig}
              </a>
            ) : null}
          </div>
        ))}
      </div>
      {(p.acara.turut ?? []).length > 0 ? (
        <div style={{ marginTop: 16 }}>
          <div className="bp-baris-label" style={{ marginBottom: 4 }}>TURUT MENGUNDANG</div>
          {(p.acara.turut ?? []).map((t) => (
            <div key={t} className="bp-orang-kecil">{t}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Acara({ p }: { p: UndanganProps }) {
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Acara</h2>
      <p className="bp-ket">Catat waktu dan tempatnya. Nomor meja ada di boarding pass Anda.</p>
      {p.sesi.map((s) => (
        <div className="bp-baris" key={s.id} style={{ flexDirection: 'column', alignItems: 'stretch', gap: 4 }}>
          <div className="bp-baris-label">{s.nama.toUpperCase()}</div>
          <div className="bp-baris-isi" style={{ textAlign: 'left', fontSize: 15 }}>{s.waktuTeks}</div>
          <div className="bp-orang-kecil">{s.lokasi || 'Lokasi menyusul'}</div>
          {s.jawaban ? (
            <div className="bp-orang-kecil" style={{ color: s.jawaban.status === 'hadir' ? '#1B7A4B' : '#8A1F1F' }}>
              Jawaban Anda: {s.jawaban.status === 'hadir' ? `hadir, ${s.jawaban.jumlah} orang` : 'tidak bisa hadir'}
            </div>
          ) : null}
        </div>
      ))}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
        {p.acara.mapsUrl ? (
          <a className="bp-tombol bp-tombol-garis" href={p.acara.mapsUrl} target="_blank" rel="noreferrer noopener">
            📍 Buka peta
          </a>
        ) : null}
        {p.acara.liveUrl ? (
          <a className="bp-tombol bp-tombol-garis" href={p.acara.liveUrl} target="_blank" rel="noreferrer noopener">
            ▶ Siaran langsung
          </a>
        ) : null}
      </div>

      {p.acara.dresscode ? (
        <div style={{ marginTop: 14 }}>
          <div className="bp-baris-label">DRESS CODE</div>
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>{p.acara.dresscode}</div>
        </div>
      ) : null}
      {p.acara.protokol ? (
        <div style={{ marginTop: 12 }}>
          <div className="bp-baris-label">CATATAN</div>
          <p className="bp-orang-kecil" style={{ whiteSpace: 'pre-wrap' }}>{p.acara.protokol}</p>
        </div>
      ) : null}
      {p.acara.parkir ? (
        <div style={{ marginTop: 12 }}>
          <div className="bp-baris-label">PARKIR</div>
          <p className="bp-orang-kecil" style={{ whiteSpace: 'pre-wrap' }}>{p.acara.parkir}</p>
        </div>
      ) : null}
    </div>
  );
}

function Kisah({ p }: { p: UndanganProps }) {
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Kisah kami</h2>
      <div className="bp-kisah">
        {(p.acara.kisah ?? []).map((k, i) => (
          <div className="bp-kisah-item" key={`${k.judul}-${i}`}>
            <div className="bp-kisah-tahun">{k.tahun}</div>
            <div>
              <div className="bp-kisah-judul">{k.judul}</div>
              {k.teks ? <p className="bp-kisah-teks" style={{ whiteSpace: 'pre-wrap' }}>{k.teks}</p> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Galeri({ p }: { p: UndanganProps }) {
  const galeri = p.acara.galeri ?? [];
  const ket = p.acara.galeriKeterangan ?? [];
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Galeri</h2>
      <div className="bp-galeri">
        {galeri.map((_, i) => (
          <figure key={i} style={{ margin: 0 }}>
            <img src={p.tautan.foto('galeri', i)} alt={ket[i] || `Foto ${i + 1}`} loading="lazy" />
            {ket[i] ? <figcaption className="bp-galeri-ket">{ket[i]}</figcaption> : null}
          </figure>
        ))}
      </div>
    </div>
  );
}

function Amplop({ p }: { p: UndanganProps }) {
  const r = p.acara.rekening;
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Amplop digital</h2>
      <p className="bp-ket">Bagi yang ingin memberi tanda kasih. Terima kasih atas doanya.</p>

      {r?.nomor ? (
        <div className="bp-rek">
          <div className="bp-rek-bank">{r.bank || 'Bank'}</div>
          <div className="bp-rek-nomor">{r.nomor}</div>
          <div className="bp-rek-atas">a.n. {r.atasNama || '—'}</div>
        </div>
      ) : null}

      {p.acara.qrisPath ? (
        <div style={{ textAlign: 'center' }}>
          <div className="bp-baris-label" style={{ marginBottom: 4 }}>QRIS</div>
          <img className="bp-qris" src={p.tautan.foto('qris')} alt="Kode QRIS" loading="lazy" />
        </div>
      ) : null}

      {p.acara.kadoAlamat ? (
        <div style={{ marginTop: 12 }}>
          <div className="bp-baris-label">ALAMAT KIRIM KADO</div>
          <p className="bp-orang-kecil" style={{ whiteSpace: 'pre-wrap' }}>{p.acara.kadoAlamat}</p>
        </div>
      ) : null}
    </div>
  );
}

function RsVP({ p }: { p: UndanganProps }) {
  const aksi = p.aksiRsvp;
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Konfirmasi kehadiran</h2>
      {p.batasRsvpTeks ? <p className="bp-ket">Ubah jawaban sampai {p.batasRsvpTeks}.</p> : <p className="bp-ket">Beri tahu kami apakah Anda bisa hadir.</p>}

      {p.statusRsvp ? (
        <div className={`bp-pesan ${p.statusRsvp === 'ok' ? 'bp-pesan-ok' : 'bp-pesan-err'}`} role="status">
          {p.statusRsvp === 'ok' ? 'RSVP tersimpan. Terima kasih!' : p.statusRsvp}
        </div>
      ) : null}

      {!p.bisaRsvp || !aksi ? (
        <p className="bp-orang-kecil">
          {p.tamu
            ? 'Batas perubahan RSVP sudah lewat. Hubungi panitia untuk perubahan.'
            : 'RSVP hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
        </p>
      ) : (
        <form action={aksi.aksi} method="post">
          <input type="hidden" name="token" value={aksi.kunci} />
          {p.sesi.map((s) => (
            <fieldset key={s.id} style={{ border: 0, padding: 0, margin: '0 0 14px' }}>
              <legend className="bp-baris-label" style={{ marginBottom: 6 }}>{s.nama.toUpperCase()}</legend>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <div className="bp-pilihan">
                <label>
                  <input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={s.jawaban?.status === 'hadir'} /> Hadir
                </label>
                <label>
                  <input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={s.jawaban?.status === 'tidak'} /> Tidak bisa
                </label>
              </div>
              <label className="bp-label-kecil" htmlFor={`jumlah_${s.id}`}>Jumlah orang</label>
              <select
                id={`jumlah_${s.id}`}
                className="bp-isian"
                name={`jumlah_${s.id}`}
                defaultValue={String(s.jawaban?.jumlah ?? Math.min(2, p.tamu?.kuota ?? 1))}
              >
                {Array.from({ length: Math.max(1, p.tamu?.kuota ?? 1) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} orang</option>
                ))}
              </select>
            </fieldset>
          ))}
          <button type="submit" className="bp-tombol bp-tombol-utama" style={{ width: '100%' }}>
            Kirim RSVP
          </button>
        </form>
      )}

      {p.tamu?.qrUrl ? (
        <div className="bp-qr-kotak" style={{ marginTop: 18 }}>
          <div className="bp-baris-label">BOARDING PASS · TUNJUKKAN SAAT MASUK</div>
          <img src={p.tamu.qrUrl} alt="Kode QR boarding pass" />
          <p className="bp-catatan">Satu tamu hanya bisa check-in satu kali per sesi.</p>
        </div>
      ) : null}
    </div>
  );
}

function Ucapan({ p }: { p: UndanganProps }) {
  const aksi = p.aksiUcapan;
  return (
    <div className="bp-kartu">
      <h2 className="bp-judul">Ucapan &amp; doa</h2>
      <p className="bp-ket">
        {p.ucapan.length > 0 ? `${p.ucapan.length} ucapan dari tamu lain.` : 'Jadilah yang pertama menulis ucapan.'}
      </p>

      {p.statusUcapan ? (
        <div className={`bp-pesan ${p.statusUcapan === 'ok' ? 'bp-pesan-ok' : 'bp-pesan-err'}`} role="status">
          {p.statusUcapan === 'ok' ? 'Ucapan terkirim. Terima kasih!' : p.statusUcapan}
        </div>
      ) : null}

      {aksi && p.tamu ? (
        <form action={aksi.aksi} method="post" style={{ marginBottom: 14 }}>
          <input type="hidden" name="token" value={aksi.kunci} />
          {p.tautan.slug ? <input type="hidden" name="slug" value={p.tautan.slug} /> : null}
          <label htmlFor="pesan-ucapan" className="bp-baris-label" style={{ display: 'block', marginBottom: 4 }}>
            UCAPAN ANDA
          </label>
          <textarea
            id="pesan-ucapan"
            name="pesan"
            className="bp-isian"
            rows={3}
            maxLength={500}
            required
            placeholder={`Tulis ucapan untuk ${p.acara.nama1} & ${p.acara.nama2}…`}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <button type="submit" className="bp-tombol bp-tombol-utama">Kirim ucapan</button>
            <span className="bp-catatan" style={{ margin: 0 }}>Terkirim sebagai {p.tamu.nama}.</span>
          </div>
        </form>
      ) : (
        <p className="bp-orang-kecil" style={{ marginBottom: 12 }}>
          Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.
        </p>
      )}

      <div className="bp-ucapan">
        {p.ucapan.map((u) => (
          <div className="bp-ucapan-item" key={u.id}>
            <div>
              <span className="bp-ucapan-nama">{u.nama}</span>
              <span className="bp-ucapan-waktu">{u.waktu}</span>
            </div>
            <p className="bp-ucapan-teks">{u.pesan}</p>
          </div>
        ))}
      </div>
      {p.acara.quotePenutup ? (
        <p className="bp-catatan" style={{ marginTop: 16, textAlign: 'center', fontStyle: 'italic' }}>{p.acara.quotePenutup}</p>
      ) : null}
    </div>
  );
}

const ISI: Record<string, (p: UndanganProps) => React.ReactNode> = {
  cover: (p) => <Cover p={p} />,
  mempelai: (p) => <Mempelai p={p} />,
  acara: (p) => <Acara p={p} />,
  hitung: (p) => {
    /* Sesi terdekat dihitung dari `sekarangIso` (data), bukan Date.now() saat render. */
    const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
    if (!depan) return null;
    return (
      <div className="bp-kartu">
        <h2 className="bp-judul">Menuju hari bahagia</h2>
        <HitungMundur target={depan.mulai} label={depan.nama} />
      </div>
    );
  },
  kisah: (p) => <Kisah p={p} />,
  galeri: (p) => <Galeri p={p} />,
  amplop: (p) => <Amplop p={p} />,
  rsvp: (p) => <RsVP p={p} />,
  ucapan: (p) => <Ucapan p={p} />,
};

export default function TemplateBoarding(props: UndanganProps) {
  /* `sekarangIso` datang sebagai data dari server, jadi render ini deterministik. */
  const semua = susunLayar(props, new Date(props.sekarangIso));
  const nav = navigasi(semua);
  const layar: LayarIsi[] = semua.map((l) => ({
    kunci: l.kunci,
    nama: l.nama,
    isi: ISI[l.kunci]?.(props) ?? null,
  }));

  const musik = props.tautan.musik;
  return (
    <div className="bp-akar">
      <div className="bp-putar">
        <span>Putar HP ke <strong>landscape</strong> untuk pengalaman terbaik.</span>
      </div>
      {musik ? <audio src={musik} autoPlay loop preload="none" style={{ display: 'none' }} /> : null}
      <LayarGeser layar={layar} label={`Undangan ${props.acara.nama1} & ${props.acara.nama2}`} />
      <div className="bp-sr" aria-hidden>
        {nav.map((n) => n.nama).join(' · ')}
      </div>
      <footer style={{ textAlign: 'center', fontSize: 10, color: '#55617A', padding: '2px 12px 8px' }}>
        Nusainvite · <Link href="/privasi" style={{ color: '#4b5670' }}>Kebijakan privasi</Link>
      </footer>
    </div>
  );
}

/* Daftarkan ke registry. Import registry dilakukan di sini supaya menambah template cukup
   menambah berkas + import sekali di app/u/_template/daftar.ts (fase 2.3). */
export const entriBoarding: EntriTemplate = {
  kode: 'boarding-pass',
  nama: 'Boarding Pass',
  Komponen: TemplateBoarding,
};
daftarkanTemplate(entriBoarding);
