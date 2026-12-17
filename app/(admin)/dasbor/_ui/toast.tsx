'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { TOMBOL } from '../_beranda/gaya';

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

type PesanToast = { teks: string; gagal: boolean; urungkan?: () => void; lalu?: () => void };

/** `urungkan`: toast tampil 5 detik dengan tombol Urungkan (hapus satu item).
    `lalu`: dijalankan bila toast hilang tanpa Urungkan (untuk hapus yang ditunda). */
export function tampilkanToast(teks: string, gagal = false, urungkan?: () => void, lalu?: () => void) {
  window.dispatchEvent(new CustomEvent('ds-toast', { detail: { teks, gagal, urungkan, lalu } }));
}

/** Hasil aksi hapus/pulihkan. */
type Hasil = { ok: boolean; pesan: string };

/* Hapus satu item dengan toast "Urungkan" 5 detik, tanpa dialog konfirmasi.
   - Dengan `pulihkan`: server langsung menghapus; Urungkan memanggil `pulihkan`.
   - Tanpa `pulihkan` (hapus permanen, mis. sesi beserta RSVP-nya): `children` disembunyikan
     dulu dan server baru menghapus setelah toast lewat tanpa Urungkan. */
export function HapusUrungkan({ label, teks, hapus, pulihkan, children, kelas = 'ds-tombol-bahaya', gaya, className, v2 }: {
  label: string; teks: string; hapus: () => Promise<Hasil>; pulihkan?: () => Promise<Hasil>;
  children?: React.ReactNode; kelas?: string;
  /** Gaya pembungkus (kartu item) yang ikut disembunyikan. */
  gaya?: React.CSSProperties; className?: string;
  /** Tombol hapus gaya v2 (teks merah, tanpa latar). */
  v2?: boolean;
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
    <div style={gaya} className={className}>
      {children}
      {v2 ? (
        <Button type="button" variant="ghost" className={cn(TOMBOL, 'mt-1 -ml-2 text-bahaya hover:bg-bahaya-latar hover:text-bahaya')} onClick={klik} disabled={proses} aria-busy={proses || undefined}>
          <Trash2 aria-hidden="true" />{proses ? 'Menghapus…' : label}
        </Button>
      ) : (
        <div className="ds-form-aksi">
          <button type="button" className={`ds-tombol ${kelas}`} onClick={klik} disabled={proses} aria-busy={proses || undefined}>
            {proses ? 'Menghapus…' : label}
          </button>
        </div>
      )}
    </div>
  );
}
