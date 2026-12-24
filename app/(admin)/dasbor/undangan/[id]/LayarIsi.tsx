import Link from 'next/link';
import { Check, ExternalLink } from 'lucide-react';
import { cn } from '@/components/utils';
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
import { FormSimpan, TombolSalin } from '../../_ui/klien';
import { Konfirmasi } from '../../_beranda/aksi';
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
import { INPUT, LABEL, KET, FORM, Kotak, Judul, Catatan } from './ui';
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
          kodeTemplate={draft.tema || u.templateKode}
          draft={draft}
          galeriLama={draft.galeri ?? []}
          fotoTunggal={{ sampul: draft.foto_sampul || '', m1: draft.foto_mempelai1 || '', m2: draft.foto_mempelai2 || '', p1: draft.potong_mempelai1 || '', p2: draft.potong_mempelai2 || '' }}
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
          <Catatan nada={keadaan.persetujuan === 'disetujui' ? 'sukses' : 'info'} className="mb-4">{TEKS_ACC[keadaan.persetujuan]}.</Catatan>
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
          <Judul>Syarat terbit</Judul>
          <ul className="mb-4 grid gap-2.5">
            {syarat.map(([t, v]) => (
              <li key={t} className={cn('flex items-center gap-2.5 text-[15px] lg:text-sm', !v && 'text-muted-foreground')}>
                {v ? (
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sukses text-white">
                    <Check className="size-3" strokeWidth={3} aria-hidden="true" />
                  </span>
                ) : (
                  <span className="mx-0.5 size-4 shrink-0 rounded-full border-2 border-muted-foreground/70" aria-hidden="true" />
                )}
                <span>{t}<span className="sr-only">{v ? ': terpenuhi' : ': belum'}</span></span>
              </li>
            ))}
          </ul>
          {keadaan.terbit ? (
            <p className={cn(KET, 'mb-4')}>
              Terbit{u.expiresAt ? `, aktif sampai ${tanggal(u.expiresAt)}` : ''}.
              {keadaan.adaPerubahan ? ' Ada perubahan yang belum tampil ke tamu.' : ''}
            </p>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {siap && (!keadaan.terbit || keadaan.adaPerubahan) ? (
              <Konfirmasi
                action={terbitkanUndangan.bind(null, projectId, false)}
                label={keadaan.terbit ? 'Terbitkan perubahan' : 'Terbitkan'}
                judul="Terbitkan undangan?"
                teks="Tamu langsung melihat versi ini lewat link undangan."
                labelYa="Terbitkan"
              />
            ) : null}
            {bolehTanpaAcc(keadaan) ? (
              <Konfirmasi
                action={terbitkanUndangan.bind(null, projectId, true)}
                label="Terbitkan tanpa ACC"
                judul="Terbitkan tanpa ACC klien?"
                teks="Hanya untuk keadaan darurat. Admin dianggap menyetujui atas nama klien, dan tamu langsung melihat versi ini."
                labelYa="Tetap terbitkan"
                variant="outline"
              />
            ) : null}
            {keadaan.terbit && linkPublik ? <TombolSalin teks={linkPublik} varian="outline" /> : null}
          </div>
        </Kotak>
      );
    }

    case 'alamat':
      return (
        <Kotak>
          <Judul sub="Alamat yang dibagikan ke tamu. Boleh diganti kapan saja; alamat lama otomatis dialihkan.">Alamat publik</Judul>
          <FormSimpan action={simpanSlug.bind(null, projectId)} className={FORM} varian="default">
            <div className="max-w-md">
              <label htmlFor="slug" className={LABEL}>Alamat</label>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">/</span>
                <input
                  id="slug" name="slug" defaultValue={u.slug || ''} placeholder="rani-dimas" maxLength={40}
                  required autoComplete="off" spellCheck={false}
                  className={cn(INPUT, 'font-mono')}
                />
              </div>
              <p className={cn(KET, 'mt-1.5')}>Huruf kecil, angka, dan tanda hubung. 3–40 karakter.</p>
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
          <FormSimpan action={gantiTemplateAksi.bind(null, projectId)} label="Pakai template ini" className={FORM} varian="default">
            <div className="grid gap-2" role="radiogroup" aria-label="Template">
              {pilihan.map((t) => (
                <div key={t.kode} className="flex items-center gap-2 rounded-lg border bg-card pr-2 has-checked:border-primary has-checked:bg-primary/10">
                  <label className="flex min-h-12 flex-1 cursor-pointer items-center gap-3 pl-3 text-[15px] lg:text-sm">
                    <input type="radio" name="kode" value={t.kode} defaultChecked={t.kode === terpakai} required className="size-4 accent-primary" />
                    <span className="font-medium">{t.nama}</span>
                    {t.kode === terpakai ? <span className={KET}>dipakai draf</span> : null}
                  </label>
                  <Link
                    href={`/dasbor/template?kode=${t.kode}`}
                    target="_blank"
                    className="inline-flex min-h-11 items-center gap-1 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground"
                  >
                    Lihat<ExternalLink className="size-3.5" aria-hidden="true" /><span className="sr-only"> template {t.nama} (tab baru)</span>
                  </Link>
                </div>
              ))}
            </div>
          </FormSimpan>
        </Kotak>
      );
    }

    case 'tamu': {
      /* "10 Des"; dibentuk di server supaya teks hidrasi sama persis. */
      const tglPendek = (iso: string | null) =>
        iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', timeZone: 'Asia/Jakarta' }) : '';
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
          tamu={tamu.map(({ token, dikirimPada, diingatkanPada, ...t }) => {
            const link = tautanTamu(dasarUrl, u.slug, token);
            return {
              ...t,
              link,
              dikirimTgl: tglPendek(dikirimPada),
              diingatkanTgl: tglPendek(diingatkanPada),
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
