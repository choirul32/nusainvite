'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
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
  const [pesan, setPesan] = useState<{ teks: string; gagal: boolean } | null>(null);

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

  useEffect(() => {
    if (!pesan) return;
    const t = setTimeout(() => setPesan(null), pesan.gagal ? 7000 : 4000);
    return () => clearTimeout(t);
  }, [pesan]);

  if (!pesan) return null;
  return (
    <div className={`ds-toast${pesan.gagal ? ' ds-toast-gagal' : ''}`} role={pesan.gagal ? 'alert' : 'status'} onClick={() => setPesan(null)}>
      {pesan.teks}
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

/* Aksi penting (Lunas, Terbitkan) lewat dialog konfirmasi dulu. */
export function Konfirmasi({ action, label, judul, teks, labelYa, kelas = 'ds-tombol-utama' }: {
  action: Aksi; label: string; judul: string; teks: string; labelYa: string; kelas?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={`ds-tombol ${kelas}`} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="ds-dialog" aria-label={judul}>
        <h2>{judul}</h2>
        <p>{teks}</p>
        <form action={action} className="ds-aksi">
          <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Batal</button>
          <TombolKirim kelas={kelas}>{labelYa}</TombolKirim>
        </form>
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
