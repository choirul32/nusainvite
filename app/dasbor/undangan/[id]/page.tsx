import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilUndanganAdmin, tandaiLunasUndangan, HARGA } from '@/lib/undangan-admin';
import { ambilAcara, adaPerubahanBelumTerbit } from '@/lib/acara';
import { daftarUcapanAdmin } from '@/lib/ucapan';
import { daftarRevisi } from '@/lib/revisi';
import { kodeAktif as adaKodeKlien } from '@/lib/tautan-klien';
import TabMempelai from './TabMempelai';
import TabAcara from './TabAcara';
import TabGaleri from './TabGaleri';
import TabAmplop from './TabAmplop';
import TabMusik from './TabMusik';
import TabTamu from './TabTamu';
import TabPetugas from './TabPetugas';
import TabUcapan from './TabUcapan';
import TabPersetujuan from './TabPersetujuan';
import { terbitkanUndangan } from './aksi';
import { daftarPetugasLink } from '@/lib/petugas-link';
import { tamuBelumJawab, statusPengingat, teksPengingat } from '@/lib/pengingat';
import { Pesan } from './ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Detail undangan — Dashboard' };

const TABS = [
  { kunci: 'mempelai', label: 'Mempelai & teks' },
  { kunci: 'acara', label: 'Acara & sesi' },
  { kunci: 'galeri', label: 'Galeri' },
  { kunci: 'amplop', label: 'Amplop' },
  { kunci: 'musik', label: 'Musik' },
  { kunci: 'tamu', label: 'Tamu' },
  { kunci: 'petugas', label: 'Petugas' },
  { kunci: 'ucapan', label: 'Ucapan' },
  { kunci: 'persetujuan', label: 'Persetujuan' },
] as const;

const rupiah = (n: number | null) => (n == null ? '—' : 'Rp' + n.toLocaleString('id-ID'));

const STATUS: Record<string, { label: string; warna: string; latar: string }> = {
  menunggu_bayar: { label: 'Menunggu bayar', warna: '#8A5B14', latar: '#FCEBC9' },
  menunggu_verifikasi: { label: 'Menunggu verifikasi', warna: '#8A5B14', latar: '#FCEBC9' },
  lunas: { label: 'Lunas', warna: '#1B7A4B', latar: '#D5EBDD' },
  batal: { label: 'Batal', warna: '#8A1F1F', latar: '#FDECEC' },
};

export default async function DetailUndangan({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; ok?: string; err?: string; kode?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const { id } = await params;
  const p = await searchParams;
  const projectId = Number(id);
  if (!Number.isInteger(projectId) || projectId <= 0) notFound();

  const u = await ambilUndanganAdmin(s.db, projectId);
  if (!u) notFound();
  const a = await ambilAcara(s.db, projectId);
  if (!a) notFound();

  const tab = (TABS.find((t) => t.kunci === p.tab)?.kunci ?? 'mempelai') as (typeof TABS)[number]['kunci'];
  const st = STATUS[u.orderStatus || ''] || { label: u.orderStatus || 'Belum ada order', warna: '#55617A', latar: '#F0F1F6' };
  const draft = a.draft;

  const [tamu, ucapan, revisi, pratinjauToken, kodeAktif] = await Promise.all([
    tab === 'tamu'
      ? s.db.query<{ id: string; nama: string; kategori: string; kuota: number; nomorMeja: string; token: string; dibukaPada: string | null }>(
          `select id::text, nama, kategori, kuota, nomor_meja as "nomorMeja", token, dibuka_pada::text as "dibukaPada"
             from guests where project_id = $1 and dihapus_pada is null order by nama limit 500`,
          [projectId],
        )
      : Promise.resolve([]),
    tab === 'ucapan' ? daftarUcapanAdmin(s.db, projectId) : Promise.resolve([]),
    tab === 'persetujuan' ? daftarRevisi(s.db, projectId) : Promise.resolve([]),
    tab === 'persetujuan' ? adaKodeKlien(s.db, projectId) : Promise.resolve(false),
    tab === 'persetujuan'
      ? s.db.query<{ t: string | null }>(`select pratinjau_token as t from projects where id = $1`, [projectId])
          .then((r) => r[0]?.t ?? null)
      : Promise.resolve(null),
  ]);

  async function lunas() {
    'use server';
    const s = await sesiAdminBaru();
    if (!s) redirect('/masuk');
    await tandaiLunasUndangan(s.db, projectId, s.admin.id);
    redirect(`/dasbor/undangan/${projectId}?tab=acara`);
  }

  const syarat: string[] = [];
  if (!u.slug) syarat.push('slug publik belum ada');
  if (u.orderStatus !== 'lunas') syarat.push('order belum lunas');
  if (draft.nama1 === '' || draft.nama2 === '') syarat.push('nama kedua mempelai belum diisi');
  if (a.sesi.length === 0) syarat.push('belum ada sesi acara');
  /* Setujui klien tidak lagi memblokir: tombol terbit di dashboard berjalan sebagai
     "admin menyetujui". Tetap ditampilkan sebagai catatan supaya admin sadar. */
  const catatan: string[] = [];
  if (!u.disetujui) catatan.push('klien belum menyetujui pratinjau — menerbitkan berarti admin menyetujui atas namanya');
  /* Isian yang sudah disimpan tapi belum diterbitkan tidak terlihat oleh tamu.
     Tanpa peringatan ini, pemilik mengira namanya "hilang" padahal masih di draft. */
  const belumTerbit = adaPerubahanBelumTerbit(a);
  if (belumTerbit) catatan.push('ada perubahan yang belum diterbitkan — tamu masih melihat versi terbit sebelumnya');

  const dasarUrl = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const petugasLink = tab === 'petugas' ? await daftarPetugasLink(s.db, projectId) : [];
  /* Pengingat tamu pindah dari /app: teks siap salin + penanda 3 hari. */
  let pengingatTamu: { jumlah: number; teks: string; boleh: boolean; bolehPada: string | null } | null = null;
  if (tab === 'tamu') {
    const belum = await tamuBelumJawab(s.db, projectId, dasarUrl, 30);
    const st = await statusPengingat(s.db, projectId);
    const namaAcara = [u.nama1, u.nama2].filter(Boolean).join(' & ') || 'acara ini';
    pengingatTamu = {
      jumlah: belum.length,
      teks: belum.length ? teksPengingat(namaAcara, belum) : '',
      boleh: st.boleh,
      bolehPada: st.bolehPada
        ? new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(st.bolehPada))
        : null,
    };
  }

  return (
    <>
      <Link href="/dasbor/undangan" style={{ fontSize: 13, color: '#55617A', textDecoration: 'none' }}>← Semua undangan</Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', margin: '10px 0 4px' }}>
        <h1 style={{ fontSize: 24, margin: 0 }}>
          {draft.nama1 || '(nama 1)'} &amp; {draft.nama2 || '(nama 2)'}
        </h1>
        <span style={{ background: st.latar, color: st.warna, padding: '4px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
          {st.label}
        </span>
        {u.diarsipPada ? (
          <span style={{ background: '#F0F1F6', color: '#55617A', padding: '4px 10px', borderRadius: 999, fontSize: 12 }}>Arsip</span>
        ) : null}
        <span style={{ fontSize: 12, color: '#8B98B0' }}>
          {u.templateKode} · <code>{u.orderKode || '—'}</code> {rupiah(u.orderHarga ?? HARGA)}
        </span>
      </div>

      <p style={{ color: '#55617A', fontSize: 13, margin: '0 0 16px' }}>
        Klien: {u.klienNama || '—'} · Link publik: <code style={{ color: u.slug ? '#2C5FA8' : '#8B98B0' }}>/{u.slug || 'belum ada'}</code>
        {u.publishedAt ? (
          <>
            {' · '}
            <a href={`/${u.slug}`} style={{ color: '#1B7A4B', textDecoration: 'none', fontSize: 12.5 }}>buka halaman tamu →</a>
          </>
        ) : null}
      </p>

      <Pesan ok={p.ok} err={p.err} />

      {catatan.length > 0 ? (
        <div style={{ background: '#FFF9E8', border: '1px solid #F0DCA6', borderRadius: 12, padding: '10px 14px', marginBottom: 16 }}>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12.5, color: '#8A6109', lineHeight: 1.7 }}>
            {catatan.map((x) => <li key={x}>{x}</li>)}
          </ul>
        </div>
      ) : null}

      {syarat.length > 0 ? (
        <div style={{ background: '#fff', border: '1px dashed #C9D0E0', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
          <div style={{ fontSize: 12, letterSpacing: '.06em', color: '#55617A', marginBottom: 6 }}>SEBELUM BISA TERBIT</div>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#55617A', lineHeight: 1.8 }}>
            {syarat.map((x) => <li key={x}>{x}</li>)}
          </ul>
          {u.orderStatus === 'menunggu_bayar' || u.orderStatus === 'menunggu_verifikasi' ? (
            <form action={lunas} style={{ marginTop: 10 }}>
              <button
                type="submit"
                style={{ background: '#14233B', color: '#fff', border: 0, borderRadius: 10, padding: '9px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              >
                Tandai order lunas
              </button>
            </form>
          ) : null}
        </div>
      ) : (
        <div style={{ background: '#D5EBDD', borderRadius: 12, padding: '12px 16px', marginBottom: 16 }}>
          <div style={{ color: '#1B7A4B', fontSize: 13.5, fontWeight: 600, marginBottom: 8 }}>
            {u.publishedAt ? 'Undangan sudah terbit. Terbitkan ulang setelah mengubah isi.' : 'Semua syarat terbit terpenuhi.'}
          </div>
          <form action={terbitkanUndangan.bind(null, projectId)} style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="submit"
              style={{ background: '#1B7A4B', color: '#fff', border: 0, borderRadius: 10, padding: '11px 18px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
            >
              {u.publishedAt ? 'Terbitkan perubahan' : 'Terbitkan undangan'}
            </button>
            {belumTerbit ? (
              <span style={{ fontSize: 12.5, color: '#8A5B14', fontWeight: 600 }}>
                Ada isian baru yang belum tampil ke tamu.
              </span>
            ) : null}
            {u.expiresAt ? (
              <span style={{ fontSize: 12.5, color: '#55617A' }}>
                Aktif sampai {new Date(u.expiresAt).toLocaleDateString('id-ID', { dateStyle: 'long' })}
              </span>
            ) : null}
          </form>
        </div>
      )}

      <nav aria-label="Bagian undangan" style={{ display: 'flex', gap: 4, flexWrap: 'wrap', borderBottom: '1px solid #E4E0D6', marginBottom: 16 }}>
        {TABS.map((t) => (
          <Link
            key={t.kunci}
            href={`/dasbor/undangan/${projectId}?tab=${t.kunci}`}
            aria-current={tab === t.kunci ? 'page' : undefined}
            style={{
              padding: '9px 13px', fontSize: 13.5, textDecoration: 'none', borderRadius: '10px 10px 0 0',
              color: tab === t.kunci ? '#14233B' : '#55617A',
              fontWeight: tab === t.kunci ? 700 : 400,
              background: tab === t.kunci ? '#fff' : 'transparent',
              borderBottom: tab === t.kunci ? '2px solid #F2A93B' : '2px solid transparent',
            }}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {tab === 'mempelai' ? (
        <TabMempelai
          id={projectId}
          draft={draft}
          galeriLama={draft.galeri ?? []}
          fotoTunggal={{ sampul: draft.foto_sampul || '', m1: draft.foto_mempelai1 || '', m2: draft.foto_mempelai2 || '' }}
        />
      ) : null}
      {tab === 'acara' ? <TabAcara id={projectId} draft={draft} sesi={a.sesi} slug={u.slug} /> : null}
      {tab === 'galeri' ? (
        <TabGaleri id={projectId} galeri={draft.galeri ?? []} keterangan={draft.galeri_keterangan ?? []} />
      ) : null}
      {tab === 'amplop' ? <TabAmplop id={projectId} draft={draft} qrisAda={Boolean(draft.qris_path)} /> : null}
      {tab === 'musik' ? <TabMusik id={projectId} draft={draft} /> : null}
      {tab === 'tamu' ? (
        <TabTamu
          id={projectId}
          tamu={tamu}
          dasarUrl={dasarUrl}
          slug={u.slug}
          pengingat={pengingatTamu ?? undefined}
        />
      ) : null}
      {tab === 'petugas' ? (
        <TabPetugas id={projectId} petugas={petugasLink.map((p) => ({ ...p, dasarUrl, slug: u.slug }))} />
      ) : null}
      {tab === 'ucapan' ? <TabUcapan id={projectId} ucapan={ucapan} /> : null}
      {tab === 'persetujuan' ? (
        <TabPersetujuan
          id={projectId}
          tautanPratinjau={pratinjauToken ? `${dasarUrl}/p/${pratinjauToken}` : null}
          revisi={revisi}
          kodeKlien={typeof p.kode === 'string' ? p.kode : undefined}
          kodeAktif={Boolean(kodeAktif)}
        />
      ) : null}
    </>
  );
}
