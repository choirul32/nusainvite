'use client';

import { useDeferredValue, useMemo, useRef, useState, useTransition } from 'react';
import { bacaTempel, KUOTA_BAWAAN, MAKS_BARIS } from '@/lib/tempel-tamu';
import { FormSimpan, TombolSalin, tampilkanToast } from '../../_ui/klien';
import {
  ubahTamuAksi, hapusTamuAksi, pulihkanTamuAksi, tempelTamuAksi, hapusSemuaTamuAksi, tandaiWaAksi,
} from './aksi';

/* Layar Tamu (T3), bagian yang butuh interaksi: cari + saring, tombol WhatsApp per tamu,
   ubah/hapus (+ Urungkan), tempel massal dengan pratinjau, hapus semua (ketik nama acara). */

export type TamuBaris = {
  id: string; nama: string; kategori: string; kuota: number; nomorMeja: string; hp: string;
  dikirim: boolean; diingatkan: boolean; rsvp: 'hadir' | 'tidak' | null; jumlahHadir: number;
  link: string; waUndang: string; waIngat: string;
};

const SARING = [
  { nilai: 'semua', label: 'Semua', cocok: () => true },
  { nilai: 'belum-kirim', label: 'Belum dikirim', cocok: (t: TamuBaris) => !t.dikirim },
  { nilai: 'belum-rsvp', label: 'Belum RSVP', cocok: (t: TamuBaris) => t.rsvp === null },
  { nilai: 'hadir', label: 'Hadir', cocok: (t: TamuBaris) => t.rsvp === 'hadir' },
  { nilai: 'tidak', label: 'Tidak hadir', cocok: (t: TamuBaris) => t.rsvp === 'tidak' },
] as const;

/** 6281234… → 0812 3456 7… supaya mudah dibaca. */
const hpTampil = (hp: string) => (hp.startsWith('62') ? '0' + hp.slice(2) : hp).replace(/(\d{4})(?=\d)/g, '$1 ');

export function DaftarTamu({ id, tamu }: { id: number; tamu: TamuBaris[] }) {
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState<(typeof SARING)[number]['nilai']>('semua');
  const [ubah, setUbah] = useState<string | null>(null);
  const q = useDeferredValue(cari.trim().toLowerCase());

  const tampil = useMemo(() => {
    const s = SARING.find((x) => x.nilai === saring)!;
    return tamu.filter((t) => s.cocok(t) && (!q || t.nama.toLowerCase().includes(q) || t.hp.includes(q.replace(/^0/, ''))));
  }, [tamu, saring, q]);

  if (tamu.length === 0) {
    return <p className="ds-kosong">Belum ada tamu. Tambahkan satu per satu atau tempel daftar sekaligus di bawah.</p>;
  }

  return (
    <>
      <div className="ds-cari" role="search">
        <input
          className="ds-input"
          type="search"
          value={cari}
          onChange={(e) => setCari(e.target.value)}
          placeholder="Cari nama atau nomor HP"
          aria-label="Cari tamu"
        />
      </div>
      <div className="ds-saring" role="group" aria-label="Saring tamu">
        {SARING.map((s) => (
          <button key={s.nilai} type="button" aria-pressed={s.nilai === saring} onClick={() => setSaring(s.nilai)}>
            {s.label} ({tamu.filter(s.cocok).length})
          </button>
        ))}
      </div>

      {tampil.length === 0 ? (
        <p className="ds-kosong">Tidak ada tamu yang cocok.</p>
      ) : (
        <div className="ds-daftar">
          {tampil.map((t) => (
            <KartuTamu key={t.id} id={id} t={t} terbuka={ubah === t.id} buka={(b) => setUbah(b ? t.id : null)} />
          ))}
        </div>
      )}
    </>
  );
}

function KartuTamu({ id, t, terbuka, buka }: { id: number; t: TamuBaris; terbuka: boolean; buka: (b: boolean) => void }) {
  const [proses, mulai] = useTransition();

  /* Belum dikirim → undangan. Sudah dikirim tapi belum RSVP → pengingat. Sudah RSVP → kirim ulang undangan. */
  const wa = !t.dikirim
    ? { href: t.waUndang, jenis: 'undang' as const, label: 'Kirim WhatsApp', kelas: 'ds-tombol-wa' }
    : t.rsvp === null
      ? { href: t.waIngat, jenis: 'ingat' as const, label: t.diingatkan ? 'Ingatkan lagi' : 'Ingatkan RSVP', kelas: 'ds-tombol-wa' }
      : { href: t.waUndang, jenis: 'undang' as const, label: 'Kirim ulang', kelas: 'ds-tombol-garis' };

  function hapus() {
    mulai(async () => {
      const h = await hapusTamuAksi(id, t.id);
      tampilkanToast(h.pesan, !h.ok, h.ok
        ? () => { pulihkanTamuAksi(id, t.id).then((r) => tampilkanToast(r.pesan, !r.ok), () => tampilkanToast('Gagal mengembalikan tamu', true)); }
        : undefined);
    });
  }

  const ket = [`${t.kuota} orang`, t.nomorMeja, t.hp ? hpTampil(t.hp) : 'tanpa nomor HP', t.kategori].filter(Boolean).join(' · ');

  return (
    <article className="ds-kartu ds-tamu" aria-busy={proses || undefined}>
      <div className="ds-tamu-kepala">
        <div>
          <h3>{t.nama}</h3>
          <p className="ds-ket">{ket}</p>
        </div>
        <div className="ds-baris" style={{ justifyContent: 'flex-end' }}>
          {t.rsvp === 'hadir' ? <span className="ds-chip ds-chip-hijau">Hadir {t.jumlahHadir}</span>
            : t.rsvp === 'tidak' ? <span className="ds-chip ds-chip-merah">Tidak hadir</span>
              : <span className="ds-chip">Belum RSVP</span>}
          {t.dikirim ? <span className="ds-chip ds-chip-biru" title="Undangan sudah dikirim lewat WhatsApp">✓ Terkirim</span> : null}
        </div>
      </div>

      <div className="ds-aksi">
        <a
          className={`ds-tombol ${wa.kelas}`}
          href={wa.href}
          target="_blank"
          rel="noopener"
          onClick={() => { tandaiWaAksi(id, t.id, wa.jenis).catch(() => tampilkanToast('Tanda terkirim gagal disimpan', true)); }}
        >
          {wa.label}
        </a>
        <button type="button" className="ds-tombol ds-tombol-garis" aria-expanded={terbuka} onClick={() => buka(!terbuka)}>
          {terbuka ? 'Tutup' : 'Ubah'}
        </button>
      </div>

      {terbuka ? (
        <>
          <FormSimpan action={ubahTamuAksi.bind(null, id)} className="ds-form ds-form-garis">
            <input type="hidden" name="tamuId" value={t.id} />
            <IsianTamu awal={t} />
          </FormSimpan>
          <div className="ds-aksi">
            <TombolSalin teks={t.link} label="Salin link tamu" kelas="ds-tombol-garis" />
            <button type="button" className="ds-tombol ds-tombol-bahaya" onClick={hapus} disabled={proses}>
              {proses ? 'Menghapus…' : 'Hapus tamu'}
            </button>
          </div>
        </>
      ) : null}
    </article>
  );
}

/** Isian nama/kuota/HP/meja/kategori, dipakai form tambah dan ubah. */
export function IsianTamu({ awal }: { awal?: Partial<TamuBaris> }) {
  const p = awal?.id ?? 'baru';
  return (
    <>
      <div className="ds-grid2">
        <div>
          <label htmlFor={`nama-${p}`} className="ds-label">Nama tamu</label>
          <input id={`nama-${p}`} name="nama" autoComplete="off" required maxLength={120} defaultValue={awal?.nama} placeholder="Budi Santoso" className="ds-input" />
        </div>
        <div>
          <label htmlFor={`hp-${p}`} className="ds-label">Nomor WhatsApp (opsional)</label>
          <input id={`hp-${p}`} name="hp" type="tel" inputMode="tel" autoComplete="off" maxLength={20} defaultValue={awal?.hp ? hpTampil(awal.hp).replace(/\s/g, '') : ''} placeholder="0812…" className="ds-input" />
        </div>
      </div>
      <div className="ds-grid3">
        <div>
          <label htmlFor={`kuota-${p}`} className="ds-label">Kuota orang</label>
          <input id={`kuota-${p}`} name="kuota" type="number" min={1} max={20} required defaultValue={awal?.kuota ?? KUOTA_BAWAAN} className="ds-input" />
        </div>
        <div>
          <label htmlFor={`meja-${p}`} className="ds-label">Nomor meja</label>
          <input id={`meja-${p}`} name="nomorMeja" maxLength={20} defaultValue={awal?.nomorMeja} placeholder="Meja 7" className="ds-input" />
        </div>
        <div>
          <label htmlFor={`kategori-${p}`} className="ds-label">Kategori</label>
          <input id={`kategori-${p}`} name="kategori" maxLength={60} defaultValue={awal?.kategori} placeholder="Keluarga" className="ds-input" />
        </div>
      </div>
    </>
  );
}

/* Tempel daftar: pratinjau dihitung di browser dengan pengurai yang sama dengan server. */
export function TempelTamu({ id, namaAda }: { id: number; namaAda: string[] }) {
  const [teks, setTeks] = useState('');
  const [proses, mulai] = useTransition();
  const tunda = useDeferredValue(teks);
  const baris = useMemo(() => bacaTempel(tunda, namaAda), [tunda, namaAda]);
  const sah = baris.filter((b) => !b.lewat).length;

  function simpan(e: React.FormEvent) {
    e.preventDefault();
    const f = new FormData();
    f.set('daftar', teks);
    mulai(async () => {
      try {
        const h = await tempelTamuAksi(id, f);
        tampilkanToast(h.pesan, !h.ok);
        if (h.ok) setTeks('');
      } catch {
        tampilkanToast('Gagal menyimpan. Periksa koneksi lalu coba lagi.', true);
      }
    });
  }

  return (
    <form onSubmit={simpan} className="ds-form">
      <div>
        <label htmlFor="tempel" className="ds-label">Satu tamu per baris: Nama | kuota | nomor HP</label>
        <textarea
          id="tempel"
          className="ds-textarea"
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder={'Budi Santoso | 2 | 0812 3456 7890\nKeluarga Pak Rahmat | 4\nSiti Aminah'}
        />
        <p className="ds-ket">Kuota dan nomor boleh dikosongkan (kuota bawaan {KUOTA_BAWAAN}). Bisa juga ditempel dari Excel/Sheets. Maks. {MAKS_BARIS} baris.</p>
      </div>

      {baris.length > 0 ? (
        <div style={{ overflowX: 'auto' }}>
          <table className="ds-tabel-tempel">
            <thead>
              <tr><th>Nama</th><th>Kuota</th><th>HP</th><th>Status</th></tr>
            </thead>
            <tbody>
              {baris.slice(0, 100).map((b) => (
                <tr key={b.baris} className={b.lewat ? 'ds-lewat' : undefined}>
                  <td>{b.nama || '—'}</td>
                  <td>{b.kuota}</td>
                  <td>{b.hp ? hpTampil(b.hp) : '—'}</td>
                  <td>{b.lewat ? `Dilewati: ${b.lewat}` : 'Baru'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {baris.length > 100 ? <p className="ds-ket">…dan {baris.length - 100} baris lagi.</p> : null}
        </div>
      ) : null}

      <div className="ds-form-aksi">
        <button type="submit" className="ds-tombol ds-tombol-utama" disabled={proses || sah === 0}>
          {proses ? 'Menyimpan…' : sah ? `Simpan ${sah} tamu` : 'Simpan'}
        </button>
      </div>
    </form>
  );
}

/* Hapus semua tamu: tombol aktif hanya setelah nama acara diketik persis. */
export function HapusSemuaTamu({ id, namaAcara, jumlah }: { id: number; namaAcara: string; jumlah: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [ketik, setKetik] = useState('');
  const [proses, mulai] = useTransition();
  const cocok = ketik.trim().toLowerCase() === namaAcara.trim().toLowerCase();

  function hapus(e: React.FormEvent) {
    e.preventDefault();
    const f = new FormData();
    f.set('konfirmasi', ketik);
    mulai(async () => {
      const h = await hapusSemuaTamuAksi(id, f);
      tampilkanToast(h.pesan, !h.ok);
      if (h.ok) { setKetik(''); ref.current?.close(); }
    });
  }

  if (jumlah === 0 || !namaAcara) return null;
  return (
    <>
      <button type="button" className="ds-tombol ds-tombol-bahaya" onClick={() => ref.current?.showModal()}>
        Hapus semua tamu ({jumlah})
      </button>
      <dialog ref={ref} className="ds-dialog" aria-label="Hapus semua tamu">
        <h2>Hapus semua {jumlah} tamu?</h2>
        <p>Link undangan pribadi mereka berhenti berfungsi. Ketik <b>{namaAcara}</b> untuk melanjutkan.</p>
        <form onSubmit={hapus} className="ds-form">
          <input className="ds-input" value={ketik} onChange={(e) => setKetik(e.target.value)} aria-label="Ketik nama acara" autoComplete="off" />
          <div className="ds-aksi">
            <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Batal</button>
            <button type="submit" className="ds-tombol ds-tombol-bahaya" disabled={!cocok || proses}>
              {proses ? 'Menghapus…' : 'Hapus semua'}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
