import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ReceiptText, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/components/utils';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { daftarPesanan, ringkasPesanan } from '@/lib/pesanan-dasbor';
import { BarisPesanan } from './BarisPesanan';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pesanan — Dashboard' };

/* Pesanan v2 (R7): antrean dari bot, bukti masuk di atas lalu yang belum bayar.
   Cari kode/nama/template + saring status jadi segmen tautan (GET, tanpa JS). */
export default async function HalamanPesanan({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  const p = await searchParams;
  const cari = (p.q || '').trim().toLowerCase();
  const status = p.status || '';

  const [semua, ringkas] = await Promise.all([
    daftarPesanan(s.db, { status, batas: cari ? 200 : 60 }),
    ringkasPesanan(s.db),
  ]);
  const daftar = cari
    ? semua.filter((o) => `${o.kode} ${o.nama} ${o.templateNama || ''}`.toLowerCase().includes(cari))
    : semua;

  const SARING = [
    { nilai: '', label: 'Semua' },
    { nilai: 'menunggu_verifikasi', label: 'Bukti masuk', n: ringkas.menungguVerifikasi },
    { nilai: 'menunggu_bayar', label: 'Belum bayar', n: ringkas.menungguBayar },
    { nilai: 'lunas', label: 'Lunas', n: ringkas.lunas },
    { nilai: 'batal', label: 'Batal' },
  ];
  const href = (nilai: string) => {
    const q = new URLSearchParams();
    if (nilai) q.set('status', nilai);
    if (p.q) q.set('q', p.q);
    return q.size ? `/dasbor/pesanan?${q}` : '/dasbor/pesanan';
  };

  return (
    <div className="ds-v2 flex flex-col gap-4 lg:gap-5">
      <header>
        <p className="text-[15px] text-muted-foreground lg:text-sm">
          {ringkas.menungguVerifikasi} bukti masuk · {ringkas.menungguBayar} belum bayar
        </p>
        <h1 className="mt-1 text-[26px] leading-tight font-bold lg:text-[28px]">Pesanan</h1>
      </header>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <form action="/dasbor/pesanan" method="get" role="search" className="relative flex-1">
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            type="search"
            name="q"
            defaultValue={p.q || ''}
            placeholder="Cari kode, nama, template"
            aria-label="Cari pesanan"
            className="h-11 bg-card pl-9 text-base lg:h-10 lg:text-sm"
          />
        </form>
        <nav aria-label="Saring pesanan" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:shrink-0 lg:overflow-visible lg:px-0">
          <div className="flex w-max min-w-full gap-1 rounded-xl bg-muted p-1">
            {SARING.map((f) => {
              const aktif = f.nilai === status;
              return (
                <Link
                  key={f.nilai}
                  href={href(f.nilai)}
                  aria-current={aktif ? 'page' : undefined}
                  className={cn(
                    'flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[15px] font-semibold whitespace-nowrap text-muted-foreground lg:h-8 lg:text-sm',
                    aktif ? 'bg-card text-foreground shadow-sm' : 'hover:text-foreground',
                  )}
                >
                  {f.label}
                  {f.n != null ? <span className="text-[13px] font-normal text-muted-foreground">{f.n}</span> : null}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>

      {daftar.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border bg-card px-6 py-10 text-center shadow-sm">
          <ReceiptText className="size-8 text-muted-foreground" aria-hidden="true" />
          <p className="text-base font-semibold">{cari ? 'Tidak ada yang cocok' : 'Belum ada pesanan'}</p>
          <p className="text-[15px] text-muted-foreground">
            {cari ? `Tidak ada pesanan untuk “${p.q}”.` : 'Pesanan dari bot Telegram muncul di sini.'}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 lg:gap-0 lg:overflow-hidden lg:rounded-xl lg:border lg:bg-card lg:shadow-sm">
          {daftar.map((o) => <BarisPesanan key={o.id} o={o} />)}
        </ul>
      )}
    </div>
  );
}
