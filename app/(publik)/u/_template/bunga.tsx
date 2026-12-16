import Link from 'next/link';
import type { UndanganProps } from '../../../../lib/undangan-props.ts';
import LayarGeser, { type LayarIsi } from './LayarGeser';
import HitungMundur from './HitungMundur';
import { susunLayar, navigasi, teksNomorMeja, sesiTerdekat } from './layar';
import { daftarkanTemplate, type EntriTemplate } from './index';
import './bunga.css';

/* Template 3: Bunga Klasik.

   Sengaja dibuat berbeda dari boarding pass: tipografi serif, palet krem/terakota,
   tata letak simetris dengan garis ornamen, tanpa QR check-in yang menonjol.
   Tetap memakai LAYAR dan aturan "layar kosong tidak dirender" dari layar.ts, jadi
   perilaku geser, navigasi, dan hitung mundur identik — yang berbeda hanya rupa.

   Data yang tersedia sama (UndanganProps), jadi tidak ada logika konten baru di sini. */

function Ornamen({ posisi }: { posisi: 'atas' | 'bawah' }) {
  return (
    <svg className={`bg-ornamen bg-ornamen-${posisi}`} width="120" height="24" viewBox="0 0 120 24" aria-hidden>
      <path d="M2 12h34M84 12h34" stroke="currentColor" strokeWidth="1.2" />
      <path d="M60 3c5 4 5 13 0 18-5-5-5-14 0-18z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="60" cy="12" r="2.4" fill="currentColor" />
      <path d="M46 12c4-5 10-5 14 0-4 5-10 5-14 0z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M74 12c-4-5-10-5-14 0 4 5 10 5 14 0z" fill="none" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function Kepala({ judul, sub }: { judul: string; sub?: string }) {
  return (
    <header className="bg-kepala">
      <Ornamen posisi="atas" />
      <h2 className="bg-judul">{judul}</h2>
      {sub ? <p className="bg-sub">{sub}</p> : null}
    </header>
  );
}

function Cover({ p }: { p: UndanganProps }) {
  const meja = teksNomorMeja(p);
  return (
    <div className="bg-cover">
      {p.acara.fotoSampul ? <img className="bg-sampul" src={p.tautan.foto('sampul')} alt="" /> : null}
      <div className="bg-cover-isi">
        <div className="bg-eyebrow">{p.acara.tagline || 'Undangan Pernikahan'}</div>
        <h1 className="bg-nama">
          {p.acara.nama1 || 'Mempelai'}
          <span className="bg-dan">&amp;</span>
          {p.acara.nama2 || 'Mempelai'}
        </h1>
        {p.sesi[0] ? <p className="bg-tanggal">{p.sesi[0].waktuTeks}</p> : null}
        <Ornamen posisi="bawah" />
        <p className="bg-kepada">
          Kepada
          <strong>{p.tamu ? p.tamu.nama : 'Tamu Undangan'}</strong>
          {meja ? <em>{meja}</em> : null}
        </p>
      </div>
    </div>
  );
}

function Mempelai({ p }: { p: UndanganProps }) {
  const orang = [
    { profil: p.acara.mempelai1, slot: 'm1', cadangan: p.acara.nama1 },
    { profil: p.acara.mempelai2, slot: 'm2', cadangan: p.acara.nama2 },
  ];
  return (
    <div className="bg-kartu">
      <Kepala judul="Mempelai" sub="Dengan penuh syukur kami mengundang Anda." />
      <div className="bg-dua">
        {orang.map((o) => (
          <div className="bg-orang" key={o.slot}>
            {o.profil.nama || o.cadangan ? <div className="bg-nama-kecil">{o.profil.nama || o.cadangan}</div> : null}
            {o.profil.ortu ? <p className="bg-teks">{o.profil.ortu}</p> : null}
            {o.profil.ig ? (
              <a className="bg-ig" href={`https://instagram.com/${o.profil.ig.replace(/^@/, '')}`} target="_blank" rel="noreferrer noopener">
                {o.profil.ig}
              </a>
            ) : null}
          </div>
        ))}
      </div>
      {(p.acara.turut ?? []).length > 0 ? (
        <div className="bg-turut">
          <div className="bg-label">Turut mengundang</div>
          {(p.acara.turut ?? []).map((t) => <p className="bg-teks" key={t}>{t}</p>)}
        </div>
      ) : null}
    </div>
  );
}

function Acara({ p }: { p: UndanganProps }) {
  return (
    <div className="bg-kartu">
      <Kepala judul="Acara" sub="Kami menantikan kehadiran Anda." />
      <div className="bg-acara">
        {p.sesi.map((s) => (
          <div className="bg-acara-item" key={s.id}>
            <div className="bg-label">{s.nama}</div>
            <div className="bg-acara-waktu">{s.waktuTeks}</div>
            <p className="bg-teks">{s.lokasi || 'Lokasi menyusul'}</p>
            {s.jawaban ? (
              <p className="bg-teks" style={{ color: s.jawaban.status === 'hadir' ? '#4A6B4F' : '#8A4B3C' }}>
                {s.jawaban.status === 'hadir' ? `Hadir · ${s.jawaban.jumlah} orang` : 'Tidak bisa hadir'}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="bg-tombol-baris">
        {p.acara.mapsUrl ? <a className="bg-tombol" href={p.acara.mapsUrl} target="_blank" rel="noreferrer noopener">Lihat peta</a> : null}
        {p.acara.liveUrl ? <a className="bg-tombol" href={p.acara.liveUrl} target="_blank" rel="noreferrer noopener">Siaran langsung</a> : null}
      </div>
      {p.acara.dresscode ? (
        <div className="bg-catatan">
          <div className="bg-label">Dress code</div>
          <p className="bg-teks">{p.acara.dresscode}</p>
        </div>
      ) : null}
      {p.acara.protokol ? <p className="bg-teks bg-catatan">{p.acara.protokol}</p> : null}
      {p.acara.parkir ? <p className="bg-teks bg-catatan">{p.acara.parkir}</p> : null}
    </div>
  );
}

function Kisah({ p }: { p: UndanganProps }) {
  return (
    <div className="bg-kartu">
      <Kepala judul="Kisah kami" />
      <div className="bg-kisah">
        {(p.acara.kisah ?? []).map((k, i) => (
          <div className="bg-kisah-item" key={`${k.judul}-${i}`}>
            <div className="bg-kisah-tahun">{k.tahun}</div>
            <div>
              <div className="bg-kisah-judul">{k.judul}</div>
              {k.teks ? <p className="bg-teks">{k.teks}</p> : null}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Galeri({ p }: { p: UndanganProps }) {
  const ket = p.acara.galeriKeterangan ?? [];
  return (
    <div className="bg-kartu">
      <Kepala judul="Galeri" />
      <div className="bg-galeri">
        {(p.acara.galeri ?? []).map((_, i) => (
          <figure key={i} className="bg-foto">
            <img src={p.tautan.foto('galeri', i)} alt={ket[i] || `Foto ${i + 1}`} loading="lazy" />
            {ket[i] ? <figcaption className="bg-label">{ket[i]}</figcaption> : null}
          </figure>
        ))}
      </div>
    </div>
  );
}

function Amplop({ p }: { p: UndanganProps }) {
  const r = p.acara.rekening;
  return (
    <div className="bg-kartu">
      <Kepala judul="Amplop digital" sub="Tanda kasih, bukan kewajiban." />
      {r?.nomor ? (
        <div className="bg-rek">
          <div className="bg-label">{r.bank}</div>
          <div className="bg-rek-nomor">{r.nomor}</div>
          <p className="bg-teks">a.n. {r.atasNama || '—'}</p>
        </div>
      ) : null}
      {p.acara.qrisPath ? (
        <div className="bg-qris">
          <div className="bg-label">QRIS</div>
          <img src={p.tautan.foto('qris')} alt="Kode QRIS" loading="lazy" />
        </div>
      ) : null}
      {p.acara.kadoAlamat ? (
        <div className="bg-catatan">
          <div className="bg-label">Alamat kirim kado</div>
          <p className="bg-teks">{p.acara.kadoAlamat}</p>
        </div>
      ) : null}
    </div>
  );
}

function RsVP({ p }: { p: UndanganProps }) {
  const aksi = p.aksiRsvp;
  return (
    <div className="bg-kartu">
      <Kepala
        judul="Konfirmasi kehadiran"
        sub={p.batasRsvpTeks ? `Mohon jawaban sebelum ${p.batasRsvpTeks}.` : 'Beri tahu kami kehadiran Anda.'}
      />
      {p.statusRsvp ? (
        <p className={`bg-pesan ${p.statusRsvp === 'ok' ? 'bg-pesan-ok' : 'bg-pesan-err'}`} role="status">
          {p.statusRsvp === 'ok' ? 'Terima kasih, jawaban Anda tersimpan.' : p.statusRsvp}
        </p>
      ) : null}

      {!p.bisaRsvp || !aksi ? (
        <p className="bg-teks">
          {p.tamu
            ? 'Batas perubahan jawaban sudah lewat. Hubungi tuan rumah untuk perubahan.'
            : 'Konfirmasi hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.'}
        </p>
      ) : (
        <form action={aksi.aksi} method="post">
          <input type="hidden" name="token" value={aksi.kunci} />
          {p.sesi.map((s) => (
            <fieldset key={s.id} className="bg-fieldset">
              <legend className="bg-label">{s.nama}</legend>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <div className="bg-pilihan">
                <label><input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={s.jawaban?.status === 'hadir'} /> Hadir</label>
                <label><input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={s.jawaban?.status === 'tidak'} /> Tidak bisa</label>
              </div>
              <label className="bg-label" htmlFor={`jumlah_${s.id}`}>Jumlah orang</label>
              <select id={`jumlah_${s.id}`} className="bg-isian" name={`jumlah_${s.id}`} defaultValue={String(s.jawaban?.jumlah ?? Math.min(2, p.tamu?.kuota ?? 1))}>
                {Array.from({ length: Math.max(1, p.tamu?.kuota ?? 1) }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>{n} orang</option>
                ))}
              </select>
            </fieldset>
          ))}
          <button type="submit" className="bg-tombol bg-tombol-utama">Kirim jawaban</button>
        </form>
      )}

      {p.tamu?.qrUrl ? (
        <div className="bg-qr">
          <div className="bg-label">Tunjukkan saat masuk</div>
          <img src={p.tamu.qrUrl} alt="Kode QR tamu" width={140} height={140} />
        </div>
      ) : null}
    </div>
  );
}

function Ucapan({ p }: { p: UndanganProps }) {
  const aksi = p.aksiUcapan;
  return (
    <div className="bg-kartu">
      <Kepala
        judul="Ucapan &amp; doa"
        sub={p.ucapan.length > 0 ? `${p.ucapan.length} ucapan dari tamu lain.` : 'Jadilah yang pertama menulis ucapan.'}
      />

      {p.statusUcapan ? (
        <p className={`bg-pesan ${p.statusUcapan === 'ok' ? 'bg-pesan-ok' : 'bg-pesan-err'}`} role="status">
          {p.statusUcapan === 'ok' ? 'Ucapan terkirim. Terima kasih.' : p.statusUcapan}
        </p>
      ) : null}

      {aksi && p.tamu ? (
        <form action={aksi.aksi} method="post" style={{ marginBottom: 14 }}>
          <input type="hidden" name="token" value={aksi.kunci} />
          {p.tautan.slug ? <input type="hidden" name="slug" value={p.tautan.slug} /> : null}
          <label htmlFor="pesan-ucapan" className="bg-label" style={{ display: 'block', marginBottom: 4 }}>
            Ucapan Anda
          </label>
          <textarea
            id="pesan-ucapan"
            name="pesan"
            className="bg-isian"
            rows={3}
            maxLength={500}
            required
            placeholder={`Tulis ucapan untuk ${p.acara.nama1} & ${p.acara.nama2}…`}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 8, flexWrap: 'wrap' }}>
            <button type="submit" className="bg-tombol bg-tombol-utama" style={{ width: 'auto' }}>Kirim ucapan</button>
            <span className="bg-label" style={{ textTransform: 'none', letterSpacing: 0 }}>Sebagai {p.tamu.nama}</span>
          </div>
        </form>
      ) : (
        <p className="bg-teks" style={{ marginBottom: 12 }}>
          Ucapan hanya bisa dikirim lewat tautan pribadi yang dikirim tuan rumah.
        </p>
      )}

      <div className="bg-ucapan">
        {p.ucapan.map((u) => (
          <div className="bg-ucapan-item" key={u.id}>
            <div className="bg-ucapan-kepala">
              <strong>{u.nama}</strong>
              <span className="bg-label">{u.waktu}</span>
            </div>
            <p className="bg-teks">{u.pesan}</p>
          </div>
        ))}
      </div>
      {p.acara.quotePenutup ? <p className="bg-penutup">{p.acara.quotePenutup}</p> : null}
    </div>
  );
}

const ISI: Record<string, (p: UndanganProps) => React.ReactNode> = {
  cover: (p) => <Cover p={p} />,
  mempelai: (p) => <Mempelai p={p} />,
  acara: (p) => <Acara p={p} />,
  hitung: (p) => {
    const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
    if (!depan) return null;
    return (
      <div className="bg-kartu">
        <Kepala judul="Menuju hari bahagia" />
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

export default function TemplateBunga(props: UndanganProps) {
  const semua = susunLayar(props, new Date(props.sekarangIso));
  const layar: LayarIsi[] = semua.map((l) => ({
    kunci: l.kunci,
    nama: l.nama,
    isi: ISI[l.kunci]?.(props) ?? null,
  }));

  /* Navigasi dipakai untuk judul aksesibilitas; tetap dihitung agar konsisten dengan
     template lain (cover tidak muncul di navigasi). */
  const nav = navigasi(semua);

  return (
    <div className="bg-akar">
      {props.tautan.musik ? <audio src={props.tautan.musik} autoPlay loop preload="none" style={{ display: 'none' }} /> : null}
      <LayarGeser layar={layar} label={`Undangan ${props.acara.nama1} & ${props.acara.nama2}`} />
      <div className="bp-sr" aria-hidden>{nav.map((n) => n.nama).join(' · ')}</div>
      <footer className="bg-kaki">
        Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
      </footer>
    </div>
  );
}

export const entriBunga: EntriTemplate = {
  kode: 'bunga',
  nama: 'Bunga Klasik',
  Komponen: TemplateBunga,
};
daftarkanTemplate(entriBunga);
