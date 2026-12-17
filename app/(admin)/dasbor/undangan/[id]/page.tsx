import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cn } from '@/components/utils';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilUndanganAdmin } from '@/lib/undangan-admin';
import { ambilAcara, adaPerubahanBelumTerbit } from '@/lib/acara';
import { hashDraft, statusPersetujuan } from '@/lib/persetujuan';
import {
  aksiBerikut, hMinus, sesiBerikutDari, langkahSelesai, statusAcara,
  type KeadaanEditor, type Langkah,
} from '@/lib/acara-dasbor';
import { namaPasangan, tanggalPendek } from '../../_ui/komponen';
import { TombolAksi, TerbitTanpaAcc, teksAksi } from './KartuAksi';
import MenuLagi from './MenuLagi';
import LayarIsi from './LayarIsi';
import { KepalaEditor, InfoAcara } from './Kepala';
import { DaftarLangkah, Progres, langkahBerikut } from './Langkah';
import { PanelPratinjau, TombolPratinjau } from './Pratinjau';
import { tanggal } from './format';
import { LAYAR, TEKS_ACC, type Layar } from './layar';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Editor acara — Dashboard' };

export default async function EditorAcara({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; kode?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const { id } = await params;
  const p = await searchParams;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) notFound();

  const [u, a] = await Promise.all([ambilUndanganAdmin(s.db, projectId), ambilAcara(s.db, projectId)]);
  if (!u || !a) notFound();

  const layar: Layar | null = p.tab && p.tab in LAYAR ? (p.tab as Layar) : null;
  const draft = a.draft;
  const dasarUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const linkPublik = u.slug ? `${dasarUrl}/${u.slug}` : null;

  const [persetujuan, hash, [hitung]] = await Promise.all([
    statusPersetujuan(s.db, projectId),
    hashDraft(s.db, projectId),
    s.db.query<{ revisi: string; tamu: string; rsvp: string; ucapan: string; petugas: string }>(
      `select (select count(*) from revisi where project_id = $1 and status = 'terbuka')::text as revisi,
              (select count(*) from guests where project_id = $1 and dihapus_pada is null)::text as tamu,
              (select count(distinct r.guest_id) from rsvp r join event_sessions es on es.id = r.session_id
                where es.project_id = $1)::text as rsvp,
              (select count(*) from ucapan where project_id = $1)::text as ucapan,
              (select count(*) from petugas_link where project_id = $1 and dicabut_pada is null)::text as petugas`,
      [projectId],
    ),
  ]);

  const terbit = Boolean(u.publishedAt);
  const adaPerubahan = adaPerubahanBelumTerbit(a);
  const keadaan: KeadaanEditor = {
    arsip: Boolean(u.diarsipPada),
    lunas: u.orderStatus == null || u.orderStatus === 'lunas',
    namaLengkap: Boolean(draft.nama1?.trim() && draft.nama2?.trim()),
    jumlahSesi: a.sesi.length,
    persetujuan,
    terbit,
    adaPerubahan,
    revisiTerbuka: Number(hitung?.revisi || 0),
  };
  const aksi = aksiBerikut(keadaan);
  const status = statusAcara({ arsip: keadaan.arsip, terbit, disetujui: persetujuan === 'disetujui', pratinjauDikirim: persetujuan !== 'belum' });
  const tuntas = terbit && !adaPerubahan;
  const selesai = langkahSelesai({ draft, jumlahSesi: a.sesi.length, disetujui: persetujuan === 'disetujui' || tuntas, terbit: tuntas });

  const sesiBerikut = sesiBerikutDari(a.sesi.map((x) => x.mulai));
  const h = sesiBerikut ? hMinus(sesiBerikut) : null;

  const nama = namaPasangan(draft as { nama1: string; nama2: string });
  const ringkasan = `/dasbor/undangan/${projectId}`;
  const ke = (tab: string) => `${ringkasan}?tab=${tab}`;
  const berikut = langkahBerikut(aksi, selesai);
  const pAksi = { aksi, projectId, keadaan, linkPublik, orderKode: u.orderKode };
  const pratinjau = { src: `/dasbor-pratinjau/${projectId}`, versi: (hash || '').slice(0, 12) };
  const info = <InfoAcara status={status} h={h} tanggal={sesiBerikut ? tanggalPendek(sesiBerikut) : null} lunas={keadaan.lunas} />;
  const menu = <MenuLagi projectId={projectId} u={u} linkPublik={terbit ? linkPublik : null} />;
  const kananLaptop = <>{menu}<TerbitTanpaAcc {...pAksi} /><TombolAksi {...pAksi} /></>;
  const kelola = [
    { tab: 'tamu', label: 'Tamu', n: hitung?.tamu ?? '0', ket: `${hitung?.rsvp ?? 0} RSVP` },
    { tab: 'petugas', label: 'Petugas', n: hitung?.petugas ?? '0', ket: 'link check-in' },
    { tab: 'ucapan', label: 'Ucapan', n: hitung?.ucapan ?? '0', ket: 'dari tamu' },
  ] as const;

  /* ---------- layar satu langkah ---------- */
  if (layar) {
    /* Layar kelola tamu tidak butuh pratinjau undangan; kolomnya dipakai untuk tabel. */
    const denganPratinjau = !['tamu', 'petugas', 'ucapan'].includes(layar);
    return (
      <div className="flex flex-col gap-4 lg:gap-5">
        <KepalaEditor
          nama={nama}
          judulHp={LAYAR[layar]}
          kembali={{ href: ringkasan, label: nama }}
          remah={[{ label: 'Acara', href: '/dasbor/undangan' }, { label: nama, href: ringkasan }, { label: LAYAR[layar] }]}
          info={info}
          kanan={kananLaptop}
          kananHp={denganPratinjau ? <TombolPratinjau {...pratinjau} className="h-10 px-3 text-sm" /> : null}
        />
        <div className={cn('lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:items-start lg:gap-5', denganPratinjau && 'xl:grid-cols-[220px_minmax(0,1fr)_270px]')}>
          <nav aria-label="Langkah isi undangan" className="sticky top-6 hidden rounded-xl border bg-card px-2.5 py-3.5 shadow-sm lg:block">
            <div className="px-2.5 pb-3"><Progres n={selesai.length} /></div>
            <DaftarLangkah projectId={projectId} selesai={selesai} berikut={berikut} aktif={layar} varian="samping" />
            <ul className="mt-2.5 flex flex-col gap-0.5 border-t px-0 pt-2.5 text-[13px]">
              {kelola.map((k) => (
                <li key={k.tab}>
                  <Link
                    href={ke(k.tab)}
                    aria-current={layar === k.tab ? 'page' : undefined}
                    className={cn('flex h-9 items-center justify-between rounded-lg px-2.5 hover:bg-muted', layar === k.tab && 'bg-muted font-semibold')}
                  >
                    <span>{k.label}</span><strong>{k.n}</strong>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <section aria-labelledby="judul-layar" className="min-w-0">
            <h2 id="judul-layar" className="mb-3 hidden text-lg font-bold lg:block">{LAYAR[layar]}</h2>
            <LayarIsi
              layar={layar}
              projectId={projectId}
              kodeBaru={typeof p.kode === 'string' ? p.kode : undefined}
              dasarUrl={dasarUrl}
              u={u}
              a={a}
              keadaan={keadaan}
              linkPublik={linkPublik}
            />
          </section>
          {denganPratinjau ? <div className="hidden xl:block"><PanelPratinjau {...pratinjau} /></div> : null}
        </div>
      </div>
    );
  }

  /* ---------- ringkasan ---------- */
  const ketLangkah: Record<Langkah, string> = {
    mempelai: keadaan.namaLengkap ? nama : 'Nama panggilan belum diisi',
    acara: a.sesi.length ? `${a.sesi.length} sesi${sesiBerikut ? ` · ${tanggal(sesiBerikut)}` : ''}` : 'Belum ada sesi',
    galeri: `${(draft.galeri ?? []).length} foto${draft.foto_sampul ? ' · ada sampul' : ''}`,
    amplop: draft.rekening?.nomor ? `${draft.rekening.bank || 'Rekening'} ${draft.rekening.nomor}` : draft.qris_path ? 'QRIS' : 'Belum diisi',
    musik: draft.musik_path ? String(draft.musik_label || 'Ada musik') : 'Tanpa musik',
    acc: TEKS_ACC[persetujuan],
    terbit: tuntas
      ? `Terbit${u.expiresAt ? ` · aktif sampai ${tanggal(u.expiresAt)}` : ''}`
      : terbit ? 'Ada perubahan yang belum terbit' : 'Belum terbit',
  };

  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <KepalaEditor
        nama={nama}
        kembali={{ href: '/dasbor/undangan', label: 'Acara' }}
        remah={[{ label: 'Acara', href: '/dasbor/undangan' }, { label: nama }]}
        info={info}
        kanan={kananLaptop}
        kananHp={menu}
      />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1fr)_270px] xl:items-start xl:gap-6">
        <div className="flex flex-col gap-4">
          <section aria-label="Langkah berikutnya" className="flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-sm lg:px-[18px]">
            <Progres n={selesai.length} besar />
            <p className="text-[15px] lg:text-sm">{teksAksi(pAksi)}</p>
            <div className="flex flex-col gap-2.5 lg:hidden">
              <TombolAksi {...pAksi} penuh />
              <TerbitTanpaAcc {...pAksi} className="w-full" />
            </div>
          </section>

          <section aria-labelledby="judul-isi" className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <h2 id="judul-isi" className="px-4 pt-3.5 pb-2.5 text-[15px] font-bold text-muted-foreground lg:px-[18px]">Isi undangan</h2>
            <DaftarLangkah projectId={projectId} selesai={selesai} berikut={berikut} ket={ketLangkah} varian="kartu" />
          </section>

          <section aria-label="Kelola tamu" className="grid grid-cols-3 gap-2 lg:gap-3">
            {kelola.map((k) => (
              <Link key={k.tab} href={ke(k.tab)} className="rounded-xl border bg-card p-3 shadow-sm hover:bg-muted lg:px-4">
                <p className="text-xl font-bold">{k.n}</p>
                <p className="mt-0.5 text-[15px] text-muted-foreground lg:text-sm">{k.label.toLowerCase()} · {k.ket}</p>
              </Link>
            ))}
          </section>

          <TombolPratinjau {...pratinjau} className="w-full xl:hidden" />
        </div>
        <div className="hidden xl:block"><PanelPratinjau {...pratinjau} /></div>
      </div>
    </div>
  );
}
