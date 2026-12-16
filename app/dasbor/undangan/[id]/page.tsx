import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilUndanganAdmin } from '@/lib/undangan-admin';
import { ambilAcara, adaPerubahanBelumTerbit } from '@/lib/acara';
import { hashDraft, statusPersetujuan } from '@/lib/persetujuan';
import {
  aksiBerikut, hMinus, sesiBerikutDari, labelH, langkahSelesai, statusAcara,
  type KeadaanEditor, type Langkah,
} from '@/lib/acara-dasbor';
import { ChipStatus, Chip, namaPasangan } from '../../_ui/komponen';
import { Pratinjau } from '../../_ui/klien';
import KartuAksi from './KartuAksi';
import MenuLagi from './MenuLagi';
import LayarIsi from './LayarIsi';
import { tanggal } from './format';
import { LAYAR, LANGKAH_EDITOR, TEKS_ACC, type Layar } from './layar';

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

  const pratinjau = <Pratinjau src={`/dasbor-pratinjau/${projectId}`} versi={(hash || '').slice(0, 12)} />;

  /* ---------- layar satu langkah ---------- */
  if (layar) {
    return (
      <div className="ds-editor">
        <Link href={`/dasbor/undangan/${projectId}`} className="ds-kembali">← {namaPasangan(draft as { nama1: string; nama2: string })}</Link>
        <div className="ds-judul">
          <h1>{LAYAR[layar]}</h1>
          {pratinjau}
        </div>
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
      </div>
    );
  }

  /* ---------- ringkasan ---------- */
  const ketLangkah: Record<Langkah, string> = {
    mempelai: keadaan.namaLengkap ? namaPasangan(draft as { nama1: string; nama2: string }) : 'Nama panggilan belum diisi',
    acara: a.sesi.length ? `${a.sesi.length} sesi${sesiBerikut ? ` · ${tanggal(sesiBerikut)}` : ''}` : 'Belum ada sesi',
    galeri: `${(draft.galeri ?? []).length} foto${draft.foto_sampul ? ' · ada sampul' : ''}`,
    amplop: draft.rekening?.nomor ? `${draft.rekening.bank || 'Rekening'} ${draft.rekening.nomor}` : draft.qris_path ? 'QRIS' : 'Opsional · belum diisi',
    musik: draft.musik_path ? String(draft.musik_label || 'Ada musik') : 'Opsional · tanpa musik',
    acc: TEKS_ACC[persetujuan],
    terbit: tuntas
      ? `Terbit${u.expiresAt ? ` · aktif sampai ${tanggal(u.expiresAt)}` : ''}`
      : terbit ? 'Ada perubahan yang belum terbit' : 'Belum terbit',
  };

  return (
    <div className="ds-editor">
      <Link href="/dasbor/undangan" className="ds-kembali">← Semua acara</Link>
      <div className="ds-ed-kepala">
        <h1>{namaPasangan(draft as { nama1: string; nama2: string })}</h1>
        <div className="ds-baris">
          {h != null ? <Chip warna={h >= 0 && h <= 7 ? 'merah' : undefined}>{labelH(h)}</Chip> : null}
          <ChipStatus status={status} />
          {!keadaan.lunas ? <Chip warna="kuning">Belum lunas</Chip> : null}
          <MenuLagi projectId={projectId} u={u} linkPublik={terbit ? linkPublik : null} />
        </div>
      </div>

      <KartuAksi aksi={aksi} projectId={projectId} keadaan={keadaan} linkPublik={linkPublik} orderKode={u.orderKode} />
      {pratinjau}

      <h2 className="ds-bagian">Isi undangan</h2>
      <ol className="ds-langkah">
        {LANGKAH_EDITOR.map((l) => {
          const cek = selesai.includes(l.kunci);
          return (
            <li key={l.kunci}>
              <Link href={`/dasbor/undangan/${projectId}?tab=${l.layar}`} className={cek ? 'ds-langkah-selesai' : l.wajib ? 'ds-langkah-wajib' : ''}>
                <span className="ds-langkah-tanda" aria-label={cek ? 'selesai' : l.wajib ? 'wajib, belum' : 'opsional'}>
                  {cek ? '✓' : l.wajib ? '' : '–'}
                </span>
                <span>
                  <strong>{LAYAR[l.layar]}</strong>
                  <small>{ketLangkah[l.kunci]}</small>
                </span>
                <span aria-hidden="true">›</span>
              </Link>
            </li>
          );
        })}
      </ol>

      <h2 className="ds-bagian">Kelola tamu</h2>
      <div className="ds-angka">
        <Link href={`/dasbor/undangan/${projectId}?tab=tamu`}>
          <small>Tamu</small>
          <b>{hitung?.tamu ?? 0}</b>
          <small>{hitung?.rsvp ?? 0} sudah RSVP</small>
        </Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=petugas`}>
          <small>Petugas</small>
          <b>{hitung?.petugas ?? 0}</b>
          <small>link check-in</small>
        </Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=ucapan`}>
          <small>Ucapan</small>
          <b>{hitung?.ucapan ?? 0}</b>
          <small>dari tamu</small>
        </Link>
      </div>
    </div>
  );
}
