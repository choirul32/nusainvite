import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilUndanganAdmin, HARGA } from '@/lib/undangan-admin';
import { ambilAcara, adaPerubahanBelumTerbit } from '@/lib/acara';
import { daftarUcapanAdmin } from '@/lib/ucapan';
import { daftarRevisi } from '@/lib/revisi';
import { kodeAktif as adaKodeKlien } from '@/lib/tautan-klien';
import { hashDraft, statusPersetujuan } from '@/lib/persetujuan';
import { daftarPetugasLink } from '@/lib/petugas-link';
import { daftarTamuAdmin } from '@/lib/tamu';
import { tautanTamu } from '@/lib/tautan-tamu';
import { PESAN_BAWAAN, PENGINGAT_BAWAAN, isiPesan, tautanWa } from '@/lib/pesan-wa';
import {
  aksiBerikut, bolehTanpaAcc, hMinus, sesiBerikutDari, labelH, langkahSelesai, statusAcara,
  type AksiBerikut, type KeadaanEditor, type Langkah,
} from '@/lib/acara-dasbor';
import { ChipStatus, Chip, namaPasangan } from '../../_ui/komponen';
import { FormNatif, FormSimpan, Konfirmasi, TombolNatif, Pratinjau, TombolSalin } from '../../_ui/klien';
import TabMempelai from './TabMempelai';
import TabAcara from './TabAcara';
import TabGaleri from './TabGaleri';
import TabAmplop from './TabAmplop';
import TabMusik from './TabMusik';
import TabTamu from './TabTamu';
import TabPetugas from './TabPetugas';
import TabUcapan from './TabUcapan';
import TabPersetujuan from './TabPersetujuan';
import { simpanSlug, tandaiLunas, terbitkanUndangan, gantiTemplateAksi, arsipkanAksi } from './aksi';
import { daftarTerdaftar } from '@/app/u/_template/index';
import '@/app/u/_template/daftar';
import { input, label, Kotak, Judul } from './ui';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Editor acara — Dashboard' };

/* Editor satu acara (docs/ux/dashboard-admin.md, T2). Tanpa ?tab= tampil ringkasan:
   kepala + aksi berikutnya, langkah "Isi undangan" bercentang, dan kartu "Kelola tamu".
   ?tab=<layar> membuka satu layar isian. Nama parameter tetap `tab` karena route unggah,
   kirim-pratinjau, tamu, dan petugas mengarahkan balik dengan ?tab=. */
const LAYAR = {
  mempelai: 'Mempelai',
  acara: 'Acara & sesi',
  galeri: 'Galeri',
  amplop: 'Amplop',
  musik: 'Musik',
  persetujuan: 'Pratinjau & ACC',
  terbit: 'Terbit',
  alamat: 'Alamat undangan',
  template: 'Template',
  tamu: 'Tamu',
  petugas: 'Petugas',
  ucapan: 'Ucapan',
} as const;
type Layar = keyof typeof LAYAR;

const LANGKAH_EDITOR: { kunci: Langkah; layar: Layar; wajib: boolean }[] = [
  { kunci: 'mempelai', layar: 'mempelai', wajib: true },
  { kunci: 'acara', layar: 'acara', wajib: true },
  { kunci: 'galeri', layar: 'galeri', wajib: false },
  { kunci: 'amplop', layar: 'amplop', wajib: false },
  { kunci: 'musik', layar: 'musik', wajib: false },
  { kunci: 'acc', layar: 'persetujuan', wajib: true },
  { kunci: 'terbit', layar: 'terbit', wajib: true },
];

const rupiah = (n: number | null) => (n == null ? '—' : 'Rp' + n.toLocaleString('id-ID'));
const tanggal = (iso: string) =>
  new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' });

const TEKS_ACC: Record<KeadaanEditor['persetujuan'], string> = {
  belum: 'Pratinjau belum dikirim ke klien',
  menunggu: 'Menunggu ACC klien',
  revisi: 'Klien minta revisi',
  disetujui: 'Disetujui klien',
  berubah: 'Isi berubah sejak pratinjau, perlu ACC ulang',
};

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

/* ---------- kepala: satu aksi berikutnya ---------- */

function KartuAksi({ aksi, projectId, keadaan, linkPublik, orderKode }: {
  aksi: AksiBerikut; projectId: number; keadaan: KeadaanEditor; linkPublik: string | null; orderKode: string | null;
}) {
  const ke = (tab: string) => `/dasbor/undangan/${projectId}?tab=${tab}`;
  let teks: string;
  let tombol: React.ReactNode = null;

  switch (aksi.jenis) {
    case 'arsip':
      teks = 'Undangan ini sudah diarsipkan; masa aktifnya berakhir.';
      break;
    case 'lunas':
      teks = `Order ${orderKode || ''} belum lunas. Isi undangan boleh dikerjakan, tapi belum bisa terbit.`;
      tombol = (
        <Konfirmasi
          action={tandaiLunas.bind(null, projectId)}
          label="Tandai lunas"
          judul="Tandai order lunas?"
          teks="Pastikan pembayaran sudah masuk ke rekening."
          labelYa="Ya, lunas"
          kelas="ds-tombol-gelap"
        />
      );
      break;
    case 'lengkapi':
      teks = aksi.langkah === 'mempelai' ? 'Nama panggilan kedua mempelai belum diisi.' : 'Belum ada sesi acara (akad, resepsi, …).';
      tombol = (
        <Link href={ke(aksi.langkah)} className="ds-tombol ds-tombol-utama">
          {aksi.langkah === 'mempelai' ? 'Isi nama mempelai' : 'Tambah sesi'}
        </Link>
      );
      break;
    case 'kirim_pratinjau':
      teks = aksi.ulang
        ? 'Isi berubah sejak pratinjau terakhir. Kirim ulang supaya klien meng-ACC versi ini.'
        : 'Isi wajib sudah lengkap. Kirim pratinjau ke klien untuk di-ACC.';
      tombol = (
        <FormNatif action={`/dasbor/undangan/${projectId}/kirim-pratinjau`}>
          <TombolNatif>{aksi.ulang ? 'Kirim ulang pratinjau' : 'Kirim pratinjau ke klien'}</TombolNatif>
        </FormNatif>
      );
      break;
    case 'revisi':
      teks = `Klien minta ${aksi.jumlah || ''} revisi. Kerjakan, lalu kirim ulang pratinjau.`;
      tombol = <Link href={ke('persetujuan')} className="ds-tombol ds-tombol-utama">Lihat revisi</Link>;
      break;
    case 'tunggu_acc':
      teks = 'Pratinjau sudah dikirim. Menunggu ACC klien.';
      tombol = <Link href={ke('persetujuan')} className="ds-tombol ds-tombol-garis">Pratinjau & ACC</Link>;
      break;
    case 'terbitkan':
      teks = aksi.ulang ? 'Klien sudah ACC perubahan. Terbitkan supaya tamu melihat versi baru.' : 'Klien sudah ACC. Undangan siap terbit.';
      tombol = (
        <Konfirmasi
          action={terbitkanUndangan.bind(null, projectId, false)}
          label={aksi.ulang ? 'Terbitkan perubahan' : 'Terbitkan'}
          judul={aksi.ulang ? 'Terbitkan perubahan?' : 'Terbitkan undangan?'}
          teks="Tamu langsung melihat versi ini lewat link undangan."
          labelYa="Terbitkan"
          kelas="ds-tombol-hijau"
        />
      );
      break;
    case 'salin':
      teks = 'Undangan sudah terbit dan tidak ada perubahan tertunda.';
      tombol = linkPublik ? <TombolSalin teks={linkPublik} /> : null;
      break;
  }

  return (
    <div className="ds-kartu ds-ed-aksi">
      <p>{teks}</p>
      <div className="ds-aksi">
        {tombol}
        {bolehTanpaAcc(keadaan) && aksi.jenis !== 'terbitkan' ? (
          <Konfirmasi
            action={terbitkanUndangan.bind(null, projectId, true)}
            label="Terbitkan tanpa ACC"
            judul="Terbitkan tanpa ACC klien?"
            teks="Hanya untuk keadaan darurat. Admin dianggap menyetujui atas nama klien, dan tamu langsung melihat versi ini."
            labelYa="Tetap terbitkan"
            kelas="ds-tombol-garis"
          />
        ) : null}
      </div>
    </div>
  );
}

/* Menu ⋯: info pesanan dan aksi jarang. */
function MenuLagi({ projectId, u, linkPublik }: {
  projectId: number; u: NonNullable<Awaited<ReturnType<typeof ambilUndanganAdmin>>>; linkPublik: string | null;
}) {
  return (
    <details className="ds-lagi">
      <summary aria-label="Menu lainnya">⋯</summary>
      <div className="ds-profil-menu">
        <p>
          Klien: {u.klienNama || '—'}<br />
          Order <code>{u.orderKode || '—'}</code> · {rupiah(u.orderHarga ?? HARGA)}<br />
          Template: {u.templateKode}
        </p>
        {linkPublik ? <a href={linkPublik} target="_blank" rel="noopener">Buka halaman tamu ↗</a> : null}
        <Link href={`/dasbor/undangan/${projectId}?tab=alamat`}>Ganti alamat (/{u.slug || '…'})</Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=persetujuan`}>Pratinjau & ACC</Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=template`}>Ganti template</Link>
        <Link href={`/dasbor/undangan/${projectId}?tab=terbit`}>Status terbit</Link>
        {u.diarsipPada ? (
          <Konfirmasi
            action={arsipkanAksi.bind(null, projectId, false)}
            label="Keluarkan dari arsip"
            judul="Keluarkan dari arsip?"
            teks="Undangan tampil lagi untuk tamu bila sudah terbit dan masa aktifnya belum lewat."
            labelYa="Keluarkan"
            kelas="ds-tombol-garis"
          />
        ) : (
          <Konfirmasi
            action={arsipkanAksi.bind(null, projectId, true)}
            label="Arsipkan"
            judul="Arsipkan undangan ini?"
            teks="Tamu tidak bisa membuka undangan lagi. Data tetap tersimpan dan bisa dikeluarkan dari arsip kapan saja."
            labelYa="Arsipkan"
            kelas="ds-tombol-bahaya"
          />
        )}
      </div>
    </details>
  );
}

/* ---------- isi tiap layar ---------- */

async function LayarIsi({ layar, projectId, kodeBaru, dasarUrl, u, a, keadaan, linkPublik }: {
  layar: Layar; projectId: number; kodeBaru?: string; dasarUrl: string;
  u: NonNullable<Awaited<ReturnType<typeof ambilUndanganAdmin>>>;
  a: NonNullable<Awaited<ReturnType<typeof ambilAcara>>>;
  keadaan: KeadaanEditor; linkPublik: string | null;
}) {
  const s = (await sesiAdminBaru())!;
  const draft = a.draft;

  switch (layar) {
    case 'mempelai':
      return (
        <TabMempelai
          id={projectId}
          draft={draft}
          galeriLama={draft.galeri ?? []}
          fotoTunggal={{ sampul: draft.foto_sampul || '', m1: draft.foto_mempelai1 || '', m2: draft.foto_mempelai2 || '' }}
        />
      );
    case 'acara':
      return <TabAcara id={projectId} draft={draft} sesi={a.sesi} />;
    case 'galeri':
      return <TabGaleri id={projectId} galeri={draft.galeri ?? []} keterangan={draft.galeri_keterangan ?? []} />;
    case 'amplop':
      return <TabAmplop id={projectId} draft={draft} qrisAda={Boolean(draft.qris_path)} />;
    case 'musik':
      return <TabMusik id={projectId} draft={draft} />;

    case 'persetujuan': {
      const [revisi, kodeAktif, [tokenWa]] = await Promise.all([
        daftarRevisi(s.db, projectId),
        adaKodeKlien(s.db, projectId),
        s.db.query<{ t: string | null; wa: string | null }>(
          /* Nomor WA klien sengaja tidak ditaruh di draft_config (draft disalin ke
             published_config saat terbit); sumbernya catatan audit 'undangan.buat'. */
          `select p.pratinjau_token as t,
                  (select a.detail->>'klien_wa' from audit a
                    where a.project_id = p.id and a.aksi = 'undangan.buat'
                    order by a.id desc limit 1) as wa
             from projects p where p.id = $1`, [projectId]),
      ]);
      const token = tokenWa?.t ?? null;
      return (
        <>
          <p className="ds-kosong" style={{ marginBottom: 14 }}>{TEKS_ACC[keadaan.persetujuan]}.</p>
          <TabPersetujuan
            id={projectId}
            tautanPratinjau={token ? `${dasarUrl}/p/${token}` : null}
            klienWa={tokenWa?.wa ?? ''}
            revisi={revisi}
            kodeKlien={kodeBaru}
            kodeAktif={Boolean(kodeAktif)}
          />
        </>
      );
    }

    case 'terbit': {
      const syarat: [string, boolean][] = [
        ['Order lunas', keadaan.lunas],
        ['Nama kedua mempelai', keadaan.namaLengkap],
        ['Minimal satu sesi acara', keadaan.jumlahSesi > 0],
        ['ACC klien atas versi ini', keadaan.persetujuan === 'disetujui'],
      ];
      const siap = syarat.every(([, v]) => v);
      return (
        <Kotak>
          <ul className="ds-syarat">
            {syarat.map(([t, v]) => <li key={t} className={v ? 'ds-syarat-ok' : ''}>{t}</li>)}
          </ul>
          {keadaan.terbit ? (
            <p className="ds-ket">
              Terbit{u.expiresAt ? `, aktif sampai ${tanggal(u.expiresAt)}` : ''}.
              {keadaan.adaPerubahan ? ' Ada perubahan yang belum tampil ke tamu.' : ''}
            </p>
          ) : null}
          <div className="ds-aksi">
            {siap && (!keadaan.terbit || keadaan.adaPerubahan) ? (
              <Konfirmasi
                action={terbitkanUndangan.bind(null, projectId, false)}
                label={keadaan.terbit ? 'Terbitkan perubahan' : 'Terbitkan'}
                judul="Terbitkan undangan?"
                teks="Tamu langsung melihat versi ini lewat link undangan."
                labelYa="Terbitkan"
                kelas="ds-tombol-hijau"
              />
            ) : null}
            {bolehTanpaAcc(keadaan) ? (
              <Konfirmasi
                action={terbitkanUndangan.bind(null, projectId, true)}
                label="Terbitkan tanpa ACC"
                judul="Terbitkan tanpa ACC klien?"
                teks="Hanya untuk keadaan darurat. Admin dianggap menyetujui atas nama klien, dan tamu langsung melihat versi ini."
                labelYa="Tetap terbitkan"
                kelas="ds-tombol-garis"
              />
            ) : null}
            {keadaan.terbit && linkPublik ? <TombolSalin teks={linkPublik} kelas="ds-tombol-garis" /> : null}
          </div>
        </Kotak>
      );
    }

    case 'alamat':
      return (
        <Kotak>
          <Judul sub="Alamat yang dibagikan ke tamu. Boleh diganti kapan saja; alamat lama otomatis dialihkan.">Alamat publik</Judul>
          <FormSimpan action={simpanSlug.bind(null, projectId)} className="ds-form">
            <div style={{ maxWidth: 420 }}>
              <label htmlFor="slug" style={label}>ALAMAT</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ color: '#8B98B0' }}>/</span>
                <input
                  id="slug" name="slug" defaultValue={u.slug || ''} placeholder="rani-dimas" maxLength={40}
                  required autoComplete="off" spellCheck={false}
                  style={{ ...input, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}
                />
              </div>
              <p className="ds-ket">Huruf kecil, angka, dan tanda hubung. 3–40 karakter.</p>
            </div>
          </FormSimpan>
        </Kotak>
      );

    case 'template': {
      const aktif = await s.db.query<{ kode: string; nama: string }>(`select kode, nama from templates where aktif order by id`);
      const terpakai = a.draft.tema === 'biru' ? 'boarding-pass' : a.draft.tema || u.templateKode;
      const ada = new Set(daftarTerdaftar().map((t) => t.kode));
      const pilihan = aktif.filter((t) => ada.has(t.kode));
      return (
        <Kotak>
          <Judul sub={`Tamu masih melihat template ${u.templateKode} sampai undangan diterbitkan ulang. Template baru mengubah draf, jadi klien perlu ACC lagi.`}>
            Template undangan
          </Judul>
          <FormSimpan action={gantiTemplateAksi.bind(null, projectId)} label="Pakai template ini" className="ds-form">
            <div className="ds-pilihan" role="radiogroup" aria-label="Template">
              {pilihan.map((t) => (
                <label key={t.kode}>
                  <input type="radio" name="kode" value={t.kode} defaultChecked={t.kode === terpakai} required />
                  {t.nama}
                  {t.kode === terpakai ? <span className="ds-ket"> · dipakai draf</span> : null}
                  <Link href={`/dasbor/template?kode=${t.kode}`} target="_blank" className="ds-ket" style={{ marginLeft: 'auto' }}>Lihat ↗</Link>
                </label>
              ))}
            </div>
          </FormSimpan>
        </Kotak>
      );
    }

    case 'tamu': {
      const [tamu, [pesan]] = await Promise.all([
        daftarTamuAdmin(s.db, projectId),
        s.db.query<{ undang: string | null; ingat: string | null }>(
          `select pesan_wa as undang, pesan_pengingat as ingat from projects where id = $1`, [projectId]),
      ]);
      const pasangan = [u.nama1, u.nama2].filter(Boolean).join(' & ');
      const sesiAwal = [...a.sesi].sort((x, y) => x.mulai.localeCompare(y.mulai))[0];
      const tanggal = sesiAwal ? tanggalPanjang(sesiAwal.mulai, sesiAwal.zona) : '';
      const data = (nama: string, link: string) => ({ nama, link, tanggal, pasangan: pasangan || 'kami' });
      const teksUndang = pesan?.undang ?? PESAN_BAWAAN;
      const teksIngat = pesan?.ingat ?? PENGINGAT_BAWAAN;
      return (
        <TabTamu
          id={projectId}
          namaAcara={pasangan}
          pesan={{ undang: pesan?.undang ?? null, ingat: pesan?.ingat ?? null }}
          contoh={data(tamu[0]?.nama ?? 'Budi Santoso', tautanTamu(dasarUrl, u.slug, tamu[0]?.token ?? 'contoh'))}
          tamu={tamu.map(({ token, ...t }) => {
            const link = tautanTamu(dasarUrl, u.slug, token);
            return {
              ...t,
              link,
              waUndang: tautanWa(t.hp, isiPesan(teksUndang, data(t.nama, link))),
              waIngat: tautanWa(t.hp, isiPesan(teksIngat, data(t.nama, link))),
            };
          })}
        />
      );
    }
    case 'petugas': {
      const petugas = await daftarPetugasLink(s.db, projectId);
      return <TabPetugas id={projectId} petugas={petugas.map((x) => ({ ...x, dasarUrl, slug: u.slug }))} />;
    }
    case 'ucapan':
      return <TabUcapan id={projectId} ucapan={await daftarUcapanAdmin(s.db, projectId)} />;
  }
}

/** "Sabtu, 20 Februari 2027" untuk penanda {tanggal} di pesan WhatsApp. */
function tanggalPanjang(iso: string, zona: string): string {
  try {
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: zona || 'Asia/Jakarta' })
      .format(new Date(String(iso).trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00')));
  } catch {
    return '';
  }
}
