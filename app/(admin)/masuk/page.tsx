import Link from 'next/link';
import { ArrowLeft, CircleAlert } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormNatif, TombolNatif } from '../dasbor/_ui/form';

export const metadata = { title: 'Masuk' };
export const dynamic = 'force-dynamic';

const LABEL = 'text-sm font-semibold';
const ISIAN = 'h-11 bg-card text-base';

/* Pintu masuk pengelola (R8 v2): email + kata sandi lewat POST native /api/auth/masuk.
   Petugas check-in tidak lewat sini; mereka memakai link akses dari tab Petugas. */
export default async function Masuk({ searchParams }: { searchParams: Promise<{ err?: string }> }) {
  const p = await searchParams;
  const galat = p.err || '';

  return (
    <main className="flex min-h-dvh items-center justify-center bg-sidebar px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="rounded-2xl border bg-card p-6 text-card-foreground shadow-lg sm:p-7">
          <p className="text-[11px] font-semibold tracking-[.18em] text-muted-foreground">NUSAINVITE</p>
          <h1 className="mt-1.5 text-[22px] leading-tight font-bold">Masuk ke dashboard</h1>
          <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">
            Untuk admin dan pemilik acara. Petugas check-in cukup memakai link dari admin.
          </p>

          {galat ? (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-bahaya-latar px-3 py-2.5 text-[15px] text-bahaya">
              <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {galat}
            </p>
          ) : null}

          <FormNatif action="/api/auth/masuk" className="mt-5 flex flex-col gap-4">
            <div className="grid gap-1.5">
              <label htmlFor="email" className={LABEL}>Email</label>
              <Input id="email" name="email" type="email" required autoComplete="username" placeholder="nama@nusainvite.web.id" className={ISIAN} />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="sandi" className={LABEL}>Kata sandi</label>
              <Input id="sandi" name="sandi" type="password" required autoComplete="current-password" className={ISIAN} />
            </div>
            <TombolNatif className={buttonVariants({ className: 'mt-1 h-11 w-full text-[15px] font-semibold' })} teksProses="Memproses…">
              Masuk
            </TombolNatif>
          </FormNatif>

          <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
            Lupa sandi? Atur ulang dari laptop pengelola: <code className="rounded bg-muted px-1 py-0.5 text-[13px]">npm run admin:tambah</code>
          </p>
        </div>
        <Link
          href="/"
          className="mx-auto mt-5 flex w-fit items-center gap-1.5 rounded-md px-2 py-2 text-[15px] text-sidebar-foreground hover:text-white"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Kembali ke halaman utama
        </Link>
      </div>
    </main>
  );
}
