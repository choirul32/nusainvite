'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createContext, useContext, useEffect, useRef, useState, useTransition } from 'react';
import { useFormStatus } from 'react-dom';

/* Komponen dashboard yang butuh interaksi di browser. Komponen tanpa interaksi
   ada di ./komponen.tsx (server). */

type Aksi = (f: FormData) => void | Promise<void>;

const IKON = {
  beranda: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  acara: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </>
  ),
  pesanan: (
    <>
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" />
      <path d="M9 8h6M9 12h6" />
    </>
  ),
};

const MENU = [
  { href: '/dasbor', label: 'Beranda', ikon: IKON.beranda, persis: true },
  { href: '/dasbor/undangan', label: 'Acara', ikon: IKON.acara, persis: false },
  { href: '/dasbor/pesanan', label: 'Pesanan', ikon: IKON.pesanan, persis: false },
];

export function MenuUtama({ buktiBaru }: { buktiBaru: number }) {
  const path = usePathname();
  return (
    <nav className="ds-menu" aria-label="Menu utama">
      {MENU.map((m) => {
        const aktif = m.persis ? path === m.href : path.startsWith(m.href);
        return (
          <Link key={m.href} href={m.href} aria-current={aktif ? 'page' : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
              {m.ikon}
            </svg>
            {m.label}
            {m.href === '/dasbor/pesanan' && buktiBaru > 0 ? (
              <span className="ds-lencana" aria-label={`${buktiBaru} bukti baru`}>{buktiBaru}</span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/* Pesan hasil aksi (?ok= / ?err=) tampil sebagai toast, lalu parameternya dibuang dari
   URL supaya tidak muncul lagi saat halaman disegarkan. */
export function Toast() {
  const q = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const ok = q.get('ok');
  const err = q.get('err');
  const [pesan, setPesan] = useState<PesanToast | null>(null);

  /* Pesan baru dari URL diambil saat render (bukan di effect); `terakhir` mencegah
     pesan yang sama dipasang berulang sebelum URL-nya dibersihkan. */
  const kunciUrl = ok || err ? `${err ? 'e' : 'o'}:${err || ok}` : null;
  const [terakhir, setTerakhir] = useState<string | null>(null);
  if (kunciUrl !== terakhir) {
    setTerakhir(kunciUrl);
    if (kunciUrl) setPesan({ teks: (err || ok)!, gagal: Boolean(err) });
  }

  useEffect(() => {
    if (!ok && !err) return;
    const sisa = new URLSearchParams(q.toString());
    sisa.delete('ok');
    sisa.delete('err');
    router.replace(sisa.size ? `${path}?${sisa}` : path, { scroll: false });
  }, [ok, err, q, router, path]);

  /* Toast dari komponen klien (FormSimpan, salin link) tanpa lewat URL. */
  useEffect(() => {
    const dengar = (e: Event) => setPesan((e as CustomEvent<PesanToast>).detail);
    window.addEventListener('ds-toast', dengar);
    return () => window.removeEventListener('ds-toast', dengar);
  }, []);

  /* `lalu` (hapus tertunda) dijalankan saat toast hilang tanpa Urungkan: habis waktu,
     diketuk, diganti toast lain, atau halaman ditutup. */
  const diurungkan = useRef(false);
  useEffect(() => {
    if (!pesan) return;
    diurungkan.current = false;
    const t = setTimeout(() => setPesan(null), pesan.urungkan ? 5000 : pesan.gagal ? 7000 : 4000);
    const tutup = () => { if (pesan.lalu && !diurungkan.current) { diurungkan.current = true; pesan.lalu(); } };
    window.addEventListener('pagehide', tutup);
    return () => { clearTimeout(t); window.removeEventListener('pagehide', tutup); tutup(); };
  }, [pesan]);

  if (!pesan) return null;
  return (
    <div className={`ds-toast${pesan.gagal ? ' ds-toast-gagal' : ''}`} role={pesan.gagal ? 'alert' : 'status'} onClick={() => setPesan(null)}>
      {pesan.teks}
      {pesan.urungkan ? (
        <button
          type="button"
          className="ds-toast-aksi"
          onClick={(e) => { e.stopPropagation(); diurungkan.current = true; const u = pesan.urungkan; setPesan(null); u?.(); }}
        >
          Urungkan
        </button>
      ) : null}
    </div>
  );
}

/* Tombol kirim yang mati selama aksi berjalan, supaya tidak terkirim dua kali. */
export function TombolKirim({ children, kelas = 'ds-tombol-utama', penuh }: { children: React.ReactNode; kelas?: string; penuh?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={`ds-tombol ${kelas}${penuh ? ' ds-tombol-penuh' : ''}`} disabled={pending}>
      {pending ? 'Memproses…' : children}
    </button>
  );
}

/* Form native (method=post ke route) yang mematikan tombolnya setelah dikirim, supaya tidak
   terkirim dua kali. useFormStatus tidak bekerja untuk action berupa URL, jadi status
   dipegang di sini. Tombol dimatikan setelah event submit selesai (setTimeout) agar nilai
   tombol dan formAction tetap ikut terkirim. */
const KirimNatif = createContext(false);

export function FormNatif({ action, children, konfirmasi, style, className }: {
  action: string; children: React.ReactNode; konfirmasi?: string;
  style?: React.CSSProperties; className?: string;
}) {
  const [kirim, setKirim] = useState(false);
  useEffect(() => {
    /* Kembali dari riwayat (bfcache): buka lagi tombolnya. */
    const buka = (e: PageTransitionEvent) => { if (e.persisted) setKirim(false); };
    window.addEventListener('pageshow', buka);
    return () => window.removeEventListener('pageshow', buka);
  }, []);
  return (
    <form
      action={action}
      method="post"
      style={style}
      className={className}
      onSubmit={(e) => {
        if (kirim) { e.preventDefault(); return; }
        if (konfirmasi && !window.confirm(konfirmasi)) { e.preventDefault(); return; }
        setTimeout(() => setKirim(true), 0);
      }}
    >
      <KirimNatif.Provider value={kirim}>{children}</KirimNatif.Provider>
    </form>
  );
}

/* Tombol submit untuk <FormNatif>. */
export function TombolNatif({ children, kelas = 'ds-tombol-utama', formAction, gaya, teksProses = 'Memproses…' }: {
  children: React.ReactNode; kelas?: string; formAction?: string; gaya?: React.CSSProperties; teksProses?: string;
}) {
  const kirim = useContext(KirimNatif);
  return (
    <button
      type="submit"
      formAction={formAction}
      className={kelas ? `ds-tombol ${kelas}` : undefined}
      style={gaya}
      disabled={kirim}
      aria-busy={kirim || undefined}
    >
      {kirim ? teksProses : children}
    </button>
  );
}

/* Aksi penting (Lunas, Terbitkan) lewat dialog konfirmasi dulu.
   `action` berupa URL = form native POST; `children` = input tersembunyi tambahan. */
export function Konfirmasi({ action, label, judul, teks, labelYa, kelas = 'ds-tombol-utama', kelasPemicu, children }: {
  action: Aksi | string; label: string; judul: string; teks: string; labelYa: string; kelas?: string;
  /** Kelas tombol pembuka bila beda dari tombol Ya. */
  kelasPemicu?: string; children?: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const batal = <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Batal</button>;
  return (
    <>
      <button type="button" className={`ds-tombol ${kelasPemicu ?? kelas}`} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="ds-dialog" aria-label={judul}>
        <h2>{judul}</h2>
        <p>{teks}</p>
        {typeof action === 'string' ? (
          <FormNatif action={action} className="ds-aksi">
            {children}
            {batal}
            <TombolNatif kelas={kelas}>{labelYa}</TombolNatif>
          </FormNatif>
        ) : (
          <form action={action} className="ds-aksi">
            {children}
            {batal}
            <TombolKirim kelas={kelas}>{labelYa}</TombolKirim>
          </form>
        )}
      </dialog>
    </>
  );
}

/* Tolak bukti: pilih alasan cepat atau tulis sendiri; alasan dikirim ke klien lewat bot. */
export function TolakBukti({ action, kode, alasan }: { action: Aksi; kode: string; alasan: Record<string, string> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pilih, setPilih] = useState('');
  return (
    <>
      <button type="button" className="ds-tombol ds-tombol-bahaya" onClick={() => ref.current?.showModal()}>Tolak</button>
      <dialog ref={ref} className="ds-dialog" aria-label={`Tolak bukti ${kode}`}>
        <h2>Tolak bukti {kode}?</h2>
        <p>Klien diberi tahu alasannya lewat bot dan bisa mengirim ulang bukti.</p>
        <form action={action}>
          <div className="ds-pilihan" role="radiogroup">
            {Object.entries(alasan).map(([k, a]) => (
              <label key={k}>
                <input type="radio" name="alasan" value={k} required onChange={() => setPilih(k)} />
                {a.charAt(0).toUpperCase() + a.slice(1)}
              </label>
            ))}
            <label>
              <input type="radio" name="alasan" value="lainnya" required onChange={() => setPilih('lainnya')} />
              Lainnya
            </label>
            {pilih === 'lainnya' ? (
              <input className="ds-input" name="lainnya" placeholder="Tulis alasannya" maxLength={200} required autoFocus />
            ) : null}
          </div>
          <div className="ds-aksi">
            <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Batal</button>
            <TombolKirim kelas="ds-tombol-bahaya">Tolak bukti</TombolKirim>
          </div>
        </form>
      </dialog>
    </>
  );
}

/* Gambar kecil bukti bayar; ketuk untuk memperbesar. */
export function FotoBukti({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [gagal, setGagal] = useState(false);
  if (gagal) return <div className="ds-bukti-foto" style={{ display: 'grid', placeItems: 'center', fontSize: 13, textAlign: 'center', cursor: 'default' }}>Foto tidak bisa dimuat. Cek di Telegram.</div>;
  return (
    <>
      <button type="button" className="ds-bukti-foto" onClick={() => ref.current?.showModal()} aria-label={`Perbesar ${alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- dialirkan dari Telegram, bukan aset statis */}
        <img
          src={src}
          alt={alt}
          onError={() => setGagal(true)}
          /* Gagal sebelum hidrasi tidak memicu onError React; cek ulang saat terpasang. */
          ref={(el) => { if (el?.complete && el.naturalWidth === 0) setGagal(true); }}
        />
      </button>
      <dialog ref={ref} className="ds-dialog ds-dialog-foto" aria-label={alt} onClick={() => ref.current?.close()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} />
      </dialog>
    </>
  );
}

type PesanToast = { teks: string; gagal: boolean; urungkan?: () => void; lalu?: () => void };

/** `urungkan`: toast tampil 5 detik dengan tombol Urungkan (hapus satu item).
    `lalu`: dijalankan bila toast hilang tanpa Urungkan (untuk hapus yang ditunda). */
export function tampilkanToast(teks: string, gagal = false, urungkan?: () => void, lalu?: () => void) {
  window.dispatchEvent(new CustomEvent('ds-toast', { detail: { teks, gagal, urungkan, lalu } }));
}

type Hasil = { ok: boolean; pesan: string };

/* Hapus satu item dengan toast "Urungkan" 5 detik, tanpa dialog konfirmasi.
   - Dengan `pulihkan`: server langsung menghapus; Urungkan memanggil `pulihkan`.
   - Tanpa `pulihkan` (hapus permanen, mis. sesi beserta RSVP-nya): `children` disembunyikan
     dulu dan server baru menghapus setelah toast lewat tanpa Urungkan. */
export function HapusUrungkan({ label, teks, hapus, pulihkan, children, kelas = 'ds-tombol-bahaya', gaya }: {
  label: string; teks: string; hapus: () => Promise<Hasil>; pulihkan?: () => Promise<Hasil>;
  children?: React.ReactNode; kelas?: string;
  /** Gaya pembungkus (kartu item) yang ikut disembunyikan. */
  gaya?: React.CSSProperties;
}) {
  const [sembunyi, setSembunyi] = useState(false);
  const [proses, mulai] = useTransition();
  const router = useRouter();
  const gagalKoneksi = () => tampilkanToast('Gagal menghapus. Periksa koneksi lalu coba lagi.', true);

  function klik() {
    if (pulihkan) {
      mulai(async () => {
        try {
          const h = await hapus();
          tampilkanToast(h.pesan, !h.ok, h.ok
            ? () => { pulihkan().then((r) => tampilkanToast(r.pesan, !r.ok), () => tampilkanToast('Gagal mengembalikan', true)); }
            : undefined);
        } catch { gagalKoneksi(); }
      });
      return;
    }
    setSembunyi(true);
    tampilkanToast(teks, false, () => setSembunyi(false), () => {
      hapus().then((h) => {
        if (!h.ok) { setSembunyi(false); tampilkanToast(h.pesan, true); } else router.refresh();
      }, () => { setSembunyi(false); gagalKoneksi(); });
    });
  }

  if (sembunyi) return null;
  return (
    <div style={gaya}>
      {children}
      <div className="ds-form-aksi">
        <button type="button" className={`ds-tombol ${kelas}`} onClick={klik} disabled={proses} aria-busy={proses || undefined}>
          {proses ? 'Menghapus…' : label}
        </button>
      </div>
    </div>
  );
}

/* ---------- Editor: simpan tanpa memuat ulang ---------- */

/* Jumlah form yang punya perubahan belum disimpan. Satu pendengar klik di document
   menahan navigasi lewat tautan (Link Next tidak memicu beforeunload). */
let formKotor = 0;
let pendengarTerpasang = false;
function pasangPenjagaTautan() {
  if (pendengarTerpasang) return;
  pendengarTerpasang = true;
  document.addEventListener('click', (e) => {
    if (formKotor === 0 || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    if (!window.confirm('Ada perubahan yang belum disimpan. Tinggalkan halaman ini?')) {
      e.preventDefault();
      e.stopPropagation();
    } else {
      formKotor = 0;
    }
  }, true);
  window.addEventListener('beforeunload', (e) => {
    if (formKotor > 0) e.preventDefault();
  });
}

type AksiHasil = (f: FormData) => Promise<{ ok: boolean; pesan: string }>;

/* Form editor: kirim lewat server action yang mengembalikan {ok, pesan}, tampilkan toast,
   posisi layar tetap. Sengaja onSubmit + startTransition (bukan <form action>) supaya React
   tidak mengosongkan isian otomatis, terutama saat simpan gagal.
   `menempel`: tombol Simpan menempel di bawah layar dan aktif hanya saat ada perubahan. */
export function FormSimpan({
  action, children, label = 'Simpan', menempel = false, kosongkan = false, selaluAktif = false,
  kelasTombol = 'ds-tombol-utama', className, konfirmasi,
}: {
  action: AksiHasil; children?: React.ReactNode; label?: string; menempel?: boolean;
  kosongkan?: boolean; selaluAktif?: boolean; kelasTombol?: string; className?: string;
  /** Pertanyaan konfirmasi sebelum kirim (untuk hapus yang tidak bisa diurungkan). */
  konfirmasi?: string;
}) {
  const [kotor, setKotor] = useState(false);
  const [proses, mulai] = useTransition();

  useEffect(() => {
    pasangPenjagaTautan();
    if (!kotor) return;
    formKotor++;
    return () => { formKotor = Math.max(0, formKotor - 1); };
  }, [kotor]);

  function kirim(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (konfirmasi && !window.confirm(konfirmasi)) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    mulai(async () => {
      try {
        const h = await action(data);
        tampilkanToast(h.pesan, !h.ok);
        if (h.ok) {
          setKotor(false);
          if (kosongkan) form.reset();
        }
      } catch {
        tampilkanToast('Gagal menyimpan. Periksa koneksi lalu coba lagi.', true);
      }
    });
  }

  const mati = proses || (!kotor && !selaluAktif);
  const tombol = (
    <button type="submit" className={`ds-tombol ${kelasTombol}`} disabled={mati} aria-busy={proses || undefined}>
      {proses ? 'Menyimpan…' : label}
    </button>
  );

  return (
    <form onSubmit={kirim} onInput={() => setKotor(true)} onChange={() => setKotor(true)} className={className}>
      {children}
      {menempel ? (
        <div className="ds-simpan">
          <span>{proses ? 'Menyimpan…' : kotor ? 'Ada perubahan belum disimpan' : 'Semua tersimpan'}</span>
          {tombol}
        </div>
      ) : (
        <div className="ds-form-aksi">{tombol}</div>
      )}
    </form>
  );
}

/* Salin tautan undangan dengan satu ketuk. */
export function TombolSalin({ teks, label = 'Salin link', kelas = 'ds-tombol-utama' }: { teks: string; label?: string; kelas?: string }) {
  return (
    <button
      type="button"
      className={`ds-tombol ${kelas}`}
      onClick={() => navigator.clipboard.writeText(teks).then(
        () => tampilkanToast('Link tersalin'),
        () => tampilkanToast('Gagal menyalin. Salin manual: ' + teks, true),
      )}
    >
      {label}
    </button>
  );
}

/* Pratinjau draf. HP: tombol membuka layar penuh. Laptop (≥1200px): panel tetap di kanan.
   `versi` berubah setiap draf tersimpan, jadi iframe dimuat ulang setelah Simpan. */
export function Pratinjau({ src, versi }: { src: string; versi: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [buka, setBuka] = useState(false);
  const url = `${src}?v=${encodeURIComponent(versi)}`;
  return (
    <>
      <button type="button" className="ds-tombol ds-tombol-garis ds-pratinjau-buka" onClick={() => { setBuka(true); ref.current?.showModal(); }}>
        Lihat pratinjau
      </button>
      <dialog ref={ref} className="ds-pratinjau-layar" aria-label="Pratinjau undangan" onClose={() => setBuka(false)}>
        <div className="ds-pratinjau-kepala">
          <strong>Pratinjau draf</strong>
          <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Tutup</button>
        </div>
        {buka ? <iframe src={url} title="Pratinjau undangan (layar penuh)" /> : null}
      </dialog>
      <aside className="ds-pratinjau-panel" aria-label="Pratinjau undangan">
        <div className="ds-pratinjau-kepala">
          <strong>Pratinjau draf</strong>
          <a href={src} target="_blank" rel="noopener">Buka ↗</a>
        </div>
        <iframe key={url} src={url} title="Pratinjau undangan" loading="lazy" />
      </aside>
    </>
  );
}

/* Dropdown template: opsi hanya nama; deskripsi template terpilih tampil di bawahnya. */
export function PilihTemplate({ templates, awal, gaya }: {
  templates: { kode: string; nama: string; deskripsi?: string | null }[]; awal: string; gaya?: React.CSSProperties;
}) {
  const [kode, setKode] = useState(awal);
  const dipilih = templates.find((t) => t.kode === kode);
  return (
    <>
      <select id="templateKode" name="templateKode" style={gaya} value={kode} onChange={(e) => setKode(e.target.value)}>
        {templates.map((t) => <option key={t.kode} value={t.kode}>{t.nama}</option>)}
      </select>
      {dipilih?.deskripsi ? <p style={{ fontSize: 12.5, color: '#55617A', margin: '6px 0 0', lineHeight: 1.5 }}>{dipilih.deskripsi}</p> : null}
    </>
  );
}
