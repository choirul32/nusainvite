import Link from 'next/link';
import { CircleCheck, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/components/utils';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { LANGKAH, buktiMasuk, daftarAcaraDasbor, hMinus, labelH, susunTugas, type AcaraDasbor } from '@/lib/acara-dasbor';
import { namaPasangan } from './_ui/komponen';
import { KartuTugas, NADA, kunciTugas } from './_beranda/kartu';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Beranda — Dashboard' };

/* Beranda v2 (R3): "Perlu dikerjakan" urut paling mendesak, satu aksi per kartu.
   Laptop: daftar + kolom kanan (acara terdekat, ringkasan). Prototipe: docs/ux/dashboard-admin.md. */
export default async function Beranda() {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const sekarang = new Date();
  const [bukti, acara] = await Promise.all([buktiMasuk(s.db), daftarAcaraDasbor(s.db, sekarang)]);
  const tugas = susunTugas(bukti, acara, sekarang);
  const aktif = acara.filter((a) => a.kelompok === 'aktif');
  const hari = sekarang.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' });

  return (
    <div className="ds-v2 flex flex-col gap-4 lg:gap-5">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[15px] text-muted-foreground lg:text-sm">{hari}</p>
          <h1 className="mt-1 text-[26px] leading-tight font-bold lg:text-[28px]">Perlu dikerjakan</h1>
        </div>
        <div className="flex items-center gap-4">
          <p className="hidden text-sm text-muted-foreground lg:block">
            {tugas.length} tugas · urut paling mendesak
          </p>
          <Button asChild variant="outline" className="h-11 px-3 text-[15px] font-semibold lg:h-10 lg:text-sm">
            <Link href="/dasbor/undangan/baru"><Plus aria-hidden="true" />Acara</Link>
          </Button>
        </div>
      </header>

      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-5">
        {tugas.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-6 py-10 text-center shadow-sm">
            <CircleCheck className="size-8 text-sukses" aria-hidden="true" />
            <p className="text-base font-semibold">Semua beres</p>
            <p className="text-[15px] text-muted-foreground">Tidak ada bukti, revisi, atau acara yang perlu ditindak.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-xl lg:border lg:bg-card lg:shadow-sm">
            {tugas.map((t) => <KartuTugas key={kunciTugas(t)} t={t} />)}
          </ul>
        )}

        <aside className="flex flex-col gap-4">
          <Terdekat aktif={aktif} sekarang={sekarang} />
          <section aria-label="Ringkasan" className="grid grid-cols-3 gap-2">
            <Angka n={aktif.length} label="acara aktif" />
            <Angka n={bukti.length} label="bukti baru" />
            <Angka n={aktif.filter((a) => a.status === 'menunggu_acc').length} label="menunggu ACC" />
          </section>
        </aside>
      </div>
    </div>
  );
}

function Angka({ n, label }: { n: number; label: string }) {
  return (
    <div className="rounded-xl bg-[#ebeef2] px-3 py-2.5 dark:bg-muted">
      <p className="text-xl font-bold">{n}</p>
      <p className="mt-0.5 text-[15px] leading-snug text-muted-foreground lg:text-[13px]">{label}</p>
    </div>
  );
}

const STATUS: Record<AcaraDasbor['status'], string> = {
  draf: 'Draf', menunggu_acc: 'Menunggu ACC', disetujui: 'Menunggu terbit', terbit: 'Terbit', arsip: 'Arsip',
};

/* Tiga acara aktif terdekat (laptop saja; di HP sudah ada di menu Acara). */
function Terdekat({ aktif, sekarang }: { aktif: AcaraDasbor[]; sekarang: Date }) {
  const daftar = aktif
    .filter((a) => a.sesiBerikut)
    .map((a) => ({ a, h: hMinus(a.sesiBerikut!, sekarang) }))
    .sort((x, y) => x.h - y.h)
    .slice(0, 3);
  if (!daftar.length) return null;
  return (
    <section className="hidden rounded-xl border bg-card px-[18px] py-4 shadow-sm lg:block">
      <h2 className="mb-2.5 text-[15px] font-bold">Acara terdekat</h2>
      <ul className="flex flex-col gap-1">
        {daftar.map(({ a, h }) => (
          <li key={a.projectId}>
            <Link
              href={`/dasbor/undangan/${a.projectId}`}
              className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-muted"
            >
              <span className={cn('w-14 shrink-0 rounded-lg py-1.5 text-center text-[13px] font-bold', NADA[h <= 7 ? 'info' : 'netral'].latar)}>
                {labelH(h)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{namaPasangan(a)}</span>
                <span className="block text-[13px] text-muted-foreground">
                  {STATUS[a.status]}
                  {a.status === 'terbit' ? '' : ` · ${a.selesai.length}/${LANGKAH.length} langkah`}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
