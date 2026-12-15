import Link from 'next/link';
import type { UndanganProps } from '../../../lib/undangan-props.ts';
import LayarGeser, { type LayarIsi } from './LayarGeser';
import HitungMundur from './HitungMundur';
import { susunLayar, navigasi, teksNomorMeja, sesiTerdekat } from './layar';
import { daftarkanTemplate, type EntriTemplate } from './index';
import './jawa.css';

/* Template 4: Jawa Klasik.

   Nuansa keraton: marun tua, krem, dan emas; gunungan wayang sebagai bingkai sampul,
   siluet gunung dan joglo, pola kawung tipis di latar, foto mempelai dalam bingkai lengkung.
   Terinspirasi tema adat Jawa yang laris di pasar, tetapi dibuat ringan: semua ornamen
   SVG/CSS inline, tanpa video latar, tanpa font eksternal.

   Perilaku (layar geser, layar kosong disembunyikan, form RSVP/ucapan) sama dengan
   template lain lewat layar.ts — yang berbeda hanya rupa. */

/* Bentuk gunungan (kayon) dalam viewBox 200×260. Dipakai untuk clip foto dan garis emas. */
const GUNUNGAN = 'M100 8C128 40 178 90 186 150C192 196 160 226 130 232H70C40 226 8 196 14 150C22 90 72 40 100 8Z';

function Gunungan({ foto }: { foto: string | null }) {
  return (
    <svg className="jw-gunungan" viewBox="0 0 200 260" role="img" aria-label="Gunungan">
      <defs>
        <clipPath id="jw-klip">
          <path d={GUNUNGAN} />
        </clipPath>
        <linearGradient id="jw-langit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F7EBD3" />
          <stop offset="1" stopColor="#E3C48E" />
        </linearGradient>
      </defs>
      <g clipPath="url(#jw-klip)">
        <rect width="200" height="260" fill="url(#jw-langit)" />
        {foto ? (
          <image href={foto} x="0" y="0" width="200" height="240" preserveAspectRatio="xMidYMid slice" />
        ) : (
          <>
            <circle cx="100" cy="92" r="22" fill="#F9E2A6" />
            <path d="M-4 176L40 120L70 150L104 104L150 158L176 132L210 170V240H-4Z" fill="#B98A7E" opacity="0.55" />
            <path d="M-4 196L34 160L72 184L118 146L162 186L210 160V240H-4Z" fill="#8E4A48" opacity="0.7" />
            {/* joglo: atap bertingkat + tiang */}
            <path d="M62 200L84 184H116L138 200Z M74 184L92 172H108L126 184Z" fill="#5B1A1E" />
            <path d="M70 200H130V224H70Z" fill="#6E2A2C" />
            <path d="M78 204V224M92 204V224M108 204V224M122 204V224" stroke="#D9B776" strokeWidth="1.2" />
            <path d="M-4 222C40 214 160 214 210 222V240H-4Z" fill="#5B1A1E" />
          </>
        )}
      </g>
      <path d={GUNUNGAN} fill="none" stroke="#D9B776" strokeWidth="3" />
      <path d={GUNUNGAN} fill="none" stroke="#B98A3E" strokeWidth="1" transform="translate(100 130) scale(0.93) translate(-100 -130)" />
      {/* lawang (gerbang) di kaki gunungan */}
      <path d="M58 232H142L134 250H66Z" fill="#5B1A1E" stroke="#D9B776" strokeWidth="1.5" />
      <path d="M92 250V238H108V250" fill="none" stroke="#D9B776" strokeWidth="1.2" />
    </svg>
  );
}

/* Pembatas: garis emas + belah ketupat + kuncup, khas ukiran Jawa. */
function Pembatas() {
  return (
    <svg className="jw-pembatas" width="150" height="22" viewBox="0 0 150 22" aria-hidden>
      <path d="M2 11h48M100 11h48" stroke="currentColor" strokeWidth="1" />
      <path d="M75 2l9 9-9 9-9-9z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M75 7l4 4-4 4-4-4z" fill="currentColor" />
      <path d="M52 11c5-6 10-6 13 0-3 6-8 6-13 0zM98 11c-5-6-10-6-13 0 3 6 8 6 13 0z" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="50" cy="11" r="1.6" fill="currentColor" />
      <circle cx="100" cy="11" r="1.6" fill="currentColor" />
    </svg>
  );
}

function Kepala({ judul, sub }: { judul: string; sub?: string }) {
  return (
    <header className="jw-kepala">
      <h2 className="jw-judul">{judul}</h2>
      <Pembatas />
      {sub ? <p className="jw-sub">{sub}</p> : null}
    </header>
  );
}

function Kartu({ children, gelap }: { children: React.ReactNode; gelap?: boolean }) {
  return (
    <div className={`jw-kartu${gelap ? ' jw-kartu-gelap' : ''}`}>
      <span className="jw-sudut jw-sudut-a" aria-hidden />
      <span className="jw-sudut jw-sudut-b" aria-hidden />
      <span className="jw-sudut jw-sudut-c" aria-hidden />
      <span className="jw-sudut jw-sudut-d" aria-hidden />
      {children}
    </div>
  );
}

function Cover({ p }: { p: UndanganProps }) {
  const meja = teksNomorMeja(p);
  return (
    <div className="jw-cover">
      <div className="jw-eyebrow">{p.acara.tagline || 'Undangan Pernikahan'}</div>
      <Gunungan foto={p.acara.fotoSampul ? p.tautan.foto('sampul') : null} />
      <h1 className="jw-nama">
        {p.acara.nama1 || 'Mempelai'}
        <span className="jw-dan">&amp;</span>
        {p.acara.nama2 || 'Mempelai'}
      </h1>
      {p.sesi[0] ? <p className="jw-tanggal">{p.sesi[0].waktuTeks}</p> : null}
      <Pembatas />
      <p className="jw-kepada">
        Sugeng rawuh
        <strong>{p.tamu ? p.tamu.nama : 'Tamu Undangan'}</strong>
        {meja ? <em>{meja}</em> : null}
      </p>
    </div>
  );
}

function Mempelai({ p }: { p: UndanganProps }) {
  const orang = [
    { profil: p.acara.mempelai1, slot: 'm1', ada: Boolean(p.acara.fotoMempelai1), cadangan: p.acara.nama1 },
    { profil: p.acara.mempelai2, slot: 'm2', ada: Boolean(p.acara.fotoMempelai2), cadangan: p.acara.nama2 },
  ];
  return (
    <Kartu>
      <Kepala judul="Mempelai" sub="Dengan memohon rahmat dan ridha-Nya, kami bermaksud menyelenggarakan pernikahan." />
      {p.acara.quoteTeks ? (
        <blockquote className="jw-kutipan">
          {p.acara.quoteTeks}
          {p.acara.quoteSumber ? <cite>{p.acara.quoteSumber}</cite> : null}
        </blockquote>
      ) : null}
      <div className="jw-dua">
        {orang.map((o, i) => (
          <div className="jw-orang" key={o.slot}>
            <div className="jw-lengkung">
              {o.ada ? (
                <img src={p.tautan.foto(o.slot)} alt={o.profil.nama || o.cadangan || 'Mempelai'} loading="lazy" />
              ) : (
                <span className="jw-inisial" aria-hidden>{(o.cadangan || o.profil.nama || '·').trim().charAt(0)}</span>
              )}
            </div>
            <div className="jw-nama-kecil">{o.profil.nama || o.cadangan}</div>
            {o.profil.ortu ? <p className="jw-teks">{o.profil.ortu}</p> : null}
            {o.profil.ig ? (
              <a className="jw-ig" href={`https://instagram.com/${o.profil.ig.replace(/^@/, '')}`} target="_blank" rel="noreferrer noopener">
                {o.profil.ig}
              </a>
            ) : null}
            {i === 0 ? <div className="jw-dan-kecil" aria-hidden>&amp;</div> : null}
          </div>
        ))}
      </div>
      {(p.acara.turut ?? []).length > 0 ? (
        <div className="jw-turut">
          <div className="jw-label">Turut mengundang</div>
          {(p.acara.turut ?? []).map((t) => <p className="jw-teks" key={t}>{t}</p>)}
        </div>
      ) : null}
    </Kartu>
  );
}

function Acara({ p }: { p: UndanganProps }) {
  return (
    <Kartu>
      <Kepala judul="Rangkaian Acara" sub="Kehadiran Bapak/Ibu/Saudara/i adalah kehormatan bagi kami." />
      <div className="jw-acara">
        {p.sesi.map((s) => (
          <div className="jw-acara-item" key={s.id}>
            <div className="jw-label">{s.nama}</div>
            <div className="jw-acara-waktu">{s.waktuTeks}</div>
            <p className="jw-teks">{s.lokasi || 'Lokasi menyusul'}</p>
            {s.jawaban ? (
              <p className={`jw-teks ${s.jawaban.status === 'hadir' ? 'jw-hadir' : 'jw-absen'}`}>
                {s.jawaban.status === 'hadir' ? `Hadir · ${s.jawaban.jumlah} orang` : 'Tidak bisa hadir'}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="jw-tombol-baris">
        {p.acara.mapsUrl ? <a className="jw-tombol" href={p.acara.mapsUrl} target="_blank" rel="noreferrer noopener">Arahkan ke lokasi</a> : null}
        {p.acara.liveUrl ? <a className="jw-tombol" href={p.acara.liveUrl} target="_blank" rel="noreferrer noopener">Siaran langsung</a> : null}
      </div>
      {p.acara.dresscode ? (
        <div className="jw-catatan">
          <div className="jw-label">Busana</div>
          <p className="jw-teks">{p.acara.dresscode}</p>
        </div>
      ) : null}
      {p.acara.protokol ? <p className="jw-teks jw-catatan">{p.acara.protokol}</p> : null}
      {p.acara.parkir ? <p className="jw-teks jw-catatan">{p.acara.parkir}</p> : null}
    </Kartu>
  );
}

function Kisah({ p }: { p: UndanganProps }) {
  return (
    <Kartu>
      <Kepala judul="Lampah Kami" sub="Perjalanan kami sampai di hari ini." />
      <ol className="jw-kisah">
        {(p.acara.kisah ?? []).map((k, i) => (
          <li className="jw-kisah-item" key={`${k.judul}-${i}`}>
            <div className="jw-kisah-tahun">{k.tahun}</div>
            <div className="jw-kisah-judul">{k.judul}</div>
            {k.teks ? <p className="jw-teks">{k.teks}</p> : null}
          </li>
        ))}
      </ol>
    </Kartu>
  );
}

function Galeri({ p }: { p: UndanganProps }) {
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

function Amplop({ p }: { p: UndanganProps }) {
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

function Rsvp({ p }: { p: UndanganProps }) {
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

function Ucapan({ p }: { p: UndanganProps }) {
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

const ISI: Record<string, (p: UndanganProps) => React.ReactNode> = {
  cover: (p) => <Cover p={p} />,
  mempelai: (p) => <Mempelai p={p} />,
  acara: (p) => <Acara p={p} />,
  hitung: (p) => {
    const depan = sesiTerdekat(p.sesi, new Date(p.sekarangIso));
    if (!depan) return null;
    return (
      <Kartu gelap>
        <Kepala judul="Ngantos Dinten Bahagia" sub="Menghitung hari menuju hari bahagia." />
        <HitungMundur target={depan.mulai} label={depan.nama} />
      </Kartu>
    );
  },
  kisah: (p) => <Kisah p={p} />,
  galeri: (p) => <Galeri p={p} />,
  amplop: (p) => <Amplop p={p} />,
  rsvp: (p) => <Rsvp p={p} />,
  ucapan: (p) => <Ucapan p={p} />,
};

export default function TemplateJawa(props: UndanganProps) {
  const semua = susunLayar(props, new Date(props.sekarangIso));
  const layar: LayarIsi[] = semua.map((l) => ({
    kunci: l.kunci,
    nama: l.nama,
    isi: ISI[l.kunci]?.(props) ?? null,
  }));
  const nav = navigasi(semua);

  return (
    <div className="jw-akar">
      {props.tautan.musik ? <audio src={props.tautan.musik} autoPlay loop preload="none" style={{ display: 'none' }} /> : null}
      <LayarGeser layar={layar} label={`Undangan ${props.acara.nama1} & ${props.acara.nama2}`} />
      <div className="bp-sr" aria-hidden>{nav.map((n) => n.nama).join(' · ')}</div>
      <footer className="jw-kaki">
        Nusainvite · <Link href="/privasi">Kebijakan privasi</Link>
      </footer>
    </div>
  );
}

export const entriJawa: EntriTemplate = {
  kode: 'jawa',
  nama: 'Jawa Klasik',
  Komponen: TemplateJawa,
};
daftarkanTemplate(entriJawa);
