import Link from 'next/link';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import type { ambilUndanganAdmin } from '@/lib/undangan-admin';
import type { ambilAcara } from '@/lib/acara';
import { daftarUcapanAdmin } from '@/lib/ucapan';
import { daftarRevisi } from '@/lib/revisi';
import { kodeAktif as adaKodeKlien } from '@/lib/tautan-klien';
import { daftarPetugasLink } from '@/lib/petugas-link';
import { daftarTamuAdmin } from '@/lib/tamu';
import { tautanTamu } from '@/lib/tautan-tamu';
import { PESAN_BAWAAN, PENGINGAT_BAWAAN, isiPesan, tautanWa } from '@/lib/pesan-wa';
import { bolehTanpaAcc, type KeadaanEditor } from '@/lib/acara-dasbor';
import { FormSimpan, Konfirmasi, TombolSalin } from '../../_ui/klien';
import TabMempelai from './TabMempelai';
import TabAcara from './TabAcara';
import TabGaleri from './TabGaleri';
import TabAmplop from './TabAmplop';
import TabMusik from './TabMusik';
import TabTamu from './TabTamu';
import TabPetugas from './TabPetugas';
import TabUcapan from './TabUcapan';
import TabPersetujuan from './TabPersetujuan';
import { simpanSlug, terbitkanUndangan, gantiTemplateAksi } from './aksi';
import { daftarTerdaftar } from '@/app/(publik)/u/_template/index';
import '@/app/(publik)/u/_template/daftar';
import { input, label, Kotak, Judul } from './ui';
import { tanggal, tanggalPanjang } from './format';
import { TEKS_ACC, type Layar } from './layar';

type Undangan = NonNullable<Awaited<ReturnType<typeof ambilUndanganAdmin>>>;
type Acara = NonNullable<Awaited<ReturnType<typeof ambilAcara>>>;

export default async function LayarIsi({ layar, projectId, kodeBaru, dasarUrl, u, a, keadaan, linkPublik }: {
  layar: Layar; projectId: number; kodeBaru?: string; dasarUrl: string;
  u: Undangan;
  a: Acara;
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
