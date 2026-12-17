'use client';

import { useDeferredValue, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Pencil, Search, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { tampilkanToast } from '../../_ui/klien';
import { hapusBanyakTamuAksi, pulihkanBanyakTamuAksi } from './aksi';
import { INPUT } from './ui';
import { AntreanWa, TombolWa, UbahTamu } from './AksiTamu';
import { SARING, urutkan, teksWa, type Kolom, type Saring, type TamuBaris, type Urutan } from './tamu-data';

/* Daftar tamu (R5). Kolom isian lebar (≥672px, container query) = tabel dengan urut, pilih banyak,
   kirim WA bergiliran, dan hapus massal. Kolom sempit (HP, laptop kecil) = kartu. */

const PER = 50;

export function Rsvp({ t }: { t: TamuBaris }) {
  const [teks, warna] = t.rsvp === 'hadir' ? [`Hadir${t.jumlahHadir ? ` ${t.jumlahHadir}` : ''}`, 'bg-sukses-latar text-sukses']
    : t.rsvp === 'tidak' ? ['Tidak', 'bg-bahaya-latar text-bahaya'] : ['Belum', 'bg-netral-latar text-netral'];
  return <span className={cn('inline-flex h-6 shrink-0 items-center rounded-full px-2.5 text-xs font-semibold', warna)}>{teks}</span>;
}

export function DaftarTamu({ id, tamu }: { id: number; tamu: TamuBaris[] }) {
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState<Saring>('semua');
  const [urut, setUrut] = useState<Urutan>({ kolom: 'nama', naik: true });
  const [hal, setHal] = useState(0);
  const [pilih, setPilih] = useState<Set<string>>(() => new Set());
  const [ubah, setUbah] = useState<string | null>(null);
  const [antrean, setAntrean] = useState<TamuBaris[]>([]);
  const [bukaAntrean, setBukaAntrean] = useState(false);
  const [proses, mulai] = useTransition();
  const q = useDeferredValue(cari.trim().toLowerCase());

  const tampil = useMemo(() => {
    const s = SARING.find((x) => x.nilai === saring)!;
    const hp = q.replace(/[\s-]/g, '').replace(/^0/, '');
    return urutkan(tamu.filter((t) => s.cocok(t) && (!q || t.nama.toLowerCase().includes(q) || (!!hp && t.hp.includes(hp)))), urut);
  }, [tamu, saring, q, urut]);

  /* Tamu yang sudah terhapus (atau tersaring keluar) tidak ikut dihitung sebagai pilihan. */
  const terpilih = tampil.filter((t) => pilih.has(t.id));
  const jumlahHal = Math.max(1, Math.ceil(tampil.length / PER));
  const halIni = Math.min(hal, jumlahHal - 1);
  const satuHal = tampil.slice(halIni * PER, halIni * PER + PER);
  const ubahIni = tamu.find((t) => t.id === ubah) ?? null;

  const semuaRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (semuaRef.current) semuaRef.current.indeterminate = terpilih.length > 0 && terpilih.length < tampil.length;
  }, [terpilih.length, tampil.length]);

  const ganti = (fn: () => void) => { fn(); setHal(0); };
  const tandaiSatu = (x: string, b: boolean) => setPilih((p) => { const n = new Set(p); if (b) n.add(x); else n.delete(x); return n; });

  function hapusPilihan() {
    const ids = terpilih.map((t) => t.id);
    mulai(async () => {
      try {
        const h = await hapusBanyakTamuAksi(id, ids);
        tampilkanToast(h.pesan, !h.ok, h.ok
          ? () => { pulihkanBanyakTamuAksi(id, h.ids).then((r) => tampilkanToast(r.pesan, !r.ok), () => tampilkanToast('Gagal mengembalikan tamu', true)); }
          : undefined);
        if (h.ok) setPilih(new Set());
      } catch {
        tampilkanToast('Gagal menghapus. Periksa koneksi lalu coba lagi.', true);
      }
    });
  }

  if (tamu.length === 0) {
    return (
      <p className="rounded-xl border border-dashed bg-card px-4 py-8 text-center text-sm text-muted-foreground">
        Belum ada tamu. Tambahkan satu per satu atau tempel daftar sekaligus lewat tombol di atas.
      </p>
    );
  }

  const kepala = (k: Kolom, judul: string, className?: string) => {
    const aktif = urut.kolom === k;
    const Ikon = !aktif ? ArrowUpDown : urut.naik ? ArrowUp : ArrowDown;
    return (
      <th className={cn('px-3 py-2.5 font-semibold', className)} aria-sort={aktif ? (urut.naik ? 'ascending' : 'descending') : undefined}>
        <button type="button" className={cn('inline-flex items-center gap-1 rounded hover:text-foreground', aktif && 'text-foreground')}
          onClick={() => ganti(() => setUrut({ kolom: k, naik: aktif ? !urut.naik : true }))}>
          {judul}<Ikon className="size-3.5" aria-hidden />
        </button>
      </th>
    );
  };

  return (
    <div className="@container">
      <div className="mb-3 flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
        <label className="relative block @2xl:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input type="search" value={cari} onChange={(e) => ganti(() => setCari(e.target.value))} placeholder="Cari nama atau nomor HP" aria-label="Cari tamu" className={cn(INPUT, 'pl-9')} />
        </label>
        <div role="group" aria-label="Saring tamu" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] @2xl:mx-0 @2xl:flex-wrap @2xl:gap-1 @2xl:px-0 @2xl:pb-0">
          {SARING.map((s) => (
            <button key={s.nilai} type="button" aria-pressed={s.nilai === saring} onClick={() => ganti(() => setSaring(s.nilai))}
              className="h-10 shrink-0 rounded-full border bg-card px-3.5 text-sm font-semibold whitespace-nowrap aria-pressed:border-sidebar aria-pressed:bg-sidebar aria-pressed:text-sidebar-foreground @2xl:h-9 @2xl:px-3 @2xl:text-[13px]">
              {s.label} <span className="font-normal opacity-80">{tamu.filter(s.cocok).length}</span>
            </button>
          ))}
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border bg-card shadow-sm" aria-label="Daftar tamu" aria-busy={proses || undefined}>
        {terpilih.length ? (
          <div className="hidden items-center gap-2 bg-sidebar px-3.5 py-2 text-sidebar-foreground @2xl:flex" role="region" aria-label="Aksi tamu terpilih">
            <span className="flex-1 text-sm font-semibold" aria-live="polite">{terpilih.length} dipilih</span>
            <Button size="sm" onClick={() => { setAntrean(terpilih); setBukaAntrean(true); }}><Send aria-hidden />Kirim WA ke {terpilih.length} tamu</Button>
            <Button size="sm" variant="outline" className="border-sidebar-border bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground" onClick={hapusPilihan} disabled={proses}>
              {proses ? 'Menghapus…' : 'Hapus'}
            </Button>
            <Button size="sm" variant="ghost" className="text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground" onClick={() => setPilih(new Set())}>Batal pilih</Button>
          </div>
        ) : null}

        {tampil.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">Tidak ada tamu yang cocok.</p>
        ) : (
          <>
            {/* Tabel: kolom lebar. */}
            <table className="hidden w-full text-left text-sm @2xl:table">
              <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="w-10 py-2.5 pl-3.5">
                    <input ref={semuaRef} type="checkbox" className="size-4 accent-sidebar" aria-label="Pilih semua tamu yang tampil"
                      checked={terpilih.length > 0 && terpilih.length === tampil.length}
                      onChange={(e) => setPilih(e.target.checked ? new Set(tampil.map((t) => t.id)) : new Set())} />
                  </th>
                  {kepala('nama', 'Nama')}
                  <th className="w-16 px-3 py-2.5 font-semibold">Kuota</th>
                  {kepala('meja', 'Meja', 'w-20')}
                  {kepala('rsvp', 'RSVP', 'w-24')}
                  {kepala('wa', 'WhatsApp', 'w-36')}
                  <th className="w-px px-3 py-2.5"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody>
                {satuHal.map((t) => (
                  <tr key={t.id} className={cn('border-b last:border-b-0', pilih.has(t.id) && 'bg-info-latar/60')}>
                    <td className="py-2 pl-3.5"><input type="checkbox" className="size-4 accent-sidebar" checked={pilih.has(t.id)} onChange={(e) => tandaiSatu(t.id, e.target.checked)} aria-label={`Pilih ${t.nama}`} /></td>
                    <td className="px-3 py-2">
                      <span className="font-semibold">{t.nama}</span>
                      {t.kategori ? <span className="block text-xs text-muted-foreground">{t.kategori}</span> : null}
                    </td>
                    <td className="px-3 py-2 tabular-nums">{t.kuota}</td>
                    <td className="px-3 py-2">{t.nomorMeja || '–'}</td>
                    <td className="px-3 py-2"><Rsvp t={t} /></td>
                    <td className={cn('px-3 py-2 whitespace-nowrap', t.dikirim ? 'text-muted-foreground' : 'font-semibold text-peringatan')}>{teksWa(t)}</td>
                    <td className="px-3 py-2">
                      <div className="flex justify-end gap-1.5">
                        <TombolWa id={id} t={t} />
                        <Button size="icon-sm" variant="ghost" aria-label={`Ubah ${t.nama}`} onClick={() => setUbah(t.id)}><Pencil aria-hidden /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Kartu: kolom sempit. */}
            <ul className="divide-y @2xl:hidden">
              {satuHal.map((t) => (
                <li key={t.id} className="flex items-center gap-2 py-2.5 pr-2.5 pl-1">
                  <button type="button" className="min-w-0 flex-1 rounded-lg px-2.5 py-1 text-left hover:bg-muted" onClick={() => setUbah(t.id)} aria-label={`Ubah ${t.nama}`}>
                    <span className="block truncate text-base font-semibold">{t.nama}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {[`${t.kuota} orang`, t.nomorMeja, t.dikirim ? teksWa(t).replace(/^\S+/, (k) => k.toLowerCase()) : 'belum dikirim'].filter(Boolean).join(' · ')}
                    </span>
                  </button>
                  {t.rsvp ? <Rsvp t={t} /> : null}
                  <TombolWa id={id} t={t} ringkas />
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between gap-2 border-t px-3.5 py-2.5 text-[13px] text-muted-foreground">
              <span>{halIni * PER + 1}–{Math.min(tampil.length, (halIni + 1) * PER)} dari {tampil.length} tamu</span>
              {jumlahHal > 1 ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" disabled={halIni === 0} onClick={() => setHal(halIni - 1)}>Sebelumnya</Button>
                  <Button size="sm" variant="outline" disabled={halIni >= jumlahHal - 1} onClick={() => setHal(halIni + 1)}>Berikutnya</Button>
                </div>
              ) : null}
            </div>
          </>
        )}
      </section>

      <UbahTamu id={id} t={ubahIni} tutup={() => setUbah(null)} />
      <AntreanWa id={id} daftar={antrean} buka={bukaAntrean} setBuka={setBukaAntrean} selesai={() => setPilih(new Set())} />
    </div>
  );
}
