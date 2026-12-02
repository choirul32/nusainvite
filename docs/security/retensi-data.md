# Retensi data dan hak hapus

Diperbarui: 2 Des 2026 · Dasar: UU No. 27/2022 tentang Pelindungan Data Pribadi dan `docs/legal/privasi.md`.

Kebijakan ini mengatur berapa lama data disimpan, siapa yang boleh menghapus, dan urutan penghapusan yang aman. Prinsipnya: simpan hanya yang diperlukan, hapus secepat mungkin setelah tujuannya selesai, dan tinggalkan jejak audit tanpa data pribadi.

**Acara selesai** = sehari setelah `event_sessions.mulai` terakhir; tanpa sesi, 30 hari setelah `projects.created_at`. **Masa simpan** dihitung dari titik itu, bukan dari tanggal impor atau RSVP. **Hapus permanen** berarti baris dan berkas tidak bisa dipulihkan; **soft delete** hanya menyembunyikan dan mencabut akses.

## Data yang disimpan dan masa simpan

| Data | Letak | Isi | Masa simpan |
| --- | --- | --- | --- |
| Acara | `projects` | nama pasangan, tanggal, lokasi, konfigurasi, ID Telegram pemilik | 12 bulan setelah acara |
| Tamu | `guests` | nama, kategori, kuota, token undangan, token QR, waktu dibuka | 12 bulan setelah acara |
| RSVP | `rsvp` | status hadir, jumlah orang, waktu perubahan | 12 bulan setelah acara |
| Check-in | `checkins` | waktu scan, sesi, ID petugas | 12 bulan setelah acara |
| Audit | `audit` | aktor, aksi, entitas, waktu, detail teknis | 24 bulan |
| Pesanan | `orders` | kode pesanan, nominal, status, ID bukti transfer Telegram | 24 bulan sejak pesanan dibuat |
| Kode masuk | `login_codes` | hash kode, waktu pakai dan kedaluwarsa | 30 hari setelah kedaluwarsa |
| Update bot | `bot_updates` | ID update Telegram | 30 hari |

Pengecualian: acara yang punya pesanan `lunas` atau `menunggu_verifikasi` disimpan sampai pesanan berumur 24 bulan. Alasannya, catatan transaksi harus utuh; data tamu ikut karena berada dalam satu baris acara. Setelah 24 bulan, seluruh acara dihapus.

## Siapa boleh menghapus

| Peran | Boleh | Batas |
| --- | --- | --- |
| Pemilik acara | Soft delete tamu; mengajukan hapus permanen acara | Tidak bisa menghapus baris audit atau memaksa purge |
| Petugas | Tidak | Hanya melihat dan check-in |
| Admin Nusainvite | Hapus permanen setelah verifikasi | Wajib menulis audit dan memeriksa pesanan aktif |
| Tamu | Mengajukan lewat pemilik atau bot | Identitas diverifikasi lewat token undangan |
| Cron retensi | Purge otomatis sesuai jadwal | Hanya data yang sudah melewati masa simpan |

## Soft delete per tamu

Soft delete adalah tindakan default saat pemilik menghapus tamu atau tamu meminta penghapusan. Jalankan dari sesi pemilik, bukan dari token tamu:

```sql
update guests
   set dihapus_pada = now()
 where id = $1 and project_id = $2 and dihapus_pada is null;
insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id, detail)
values ($2, $3, 'tamu.hapus', 'guests', $1::text,
        jsonb_build_object('cara', 'dashboard'));
```

Akibat soft delete: tautan `/u/<token>` dan QR tidak berlaku, tamu hilang dari daftar dan ekspor, dan check-in ditolak. Baris `rsvp` serta `checkins` belum terhapus, jadi rekap historis masih memuat angkanya sampai purge. Nama dan token juga masih tersimpan; karena itu soft delete wajib diikuti purge paling lambat 30 hari.

Soft delete bisa dibatalkan dalam 30 hari bila permintaan ditarik: `update guests set dihapus_pada = null where id = $1 and dihapus_pada > now() - interval '30 days';`.

## Hapus permanen per acara

1. Pastikan permintaan datang dari pemilik yang masih punya sesi aktif, atau dari admin. Jangan menerima instruksi hapus acara lewat token tamu.
2. Periksa pesanan: bila ada `menunggu_verifikasi` atau sengketa pembayaran, tunda maksimal 6 bulan dan catat alasannya.
3. Kirim salinan CSV tamu ke pemilik sebagai arsip terakhir, bila diminta.
4. Hapus semua objek Storage dengan awalan `project_id/` (lihat `docs/ops/storage.md`). Bila gagal, batalkan penghapusan dan ulangi.
5. Catat jumlah tamu, RSVP, check-in, dan pesanan untuk ringkasan audit.
6. Jalankan `delete from projects where id = $1;`. Semua tabel anak ikut terhapus lewat `on delete cascade`.
7. Tulis satu baris audit pengganti tanpa data pribadi:
```sql
insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id, detail)
values (null, $2, 'acara.hapus_permanen', 'projects', $1::text,
        jsonb_build_object('tamu', $3, 'rsvp', $4, 'checkin', $5, 'pesanan', $6));
```
8. Verifikasi `select count(*) from projects where id = $1` bernilai 0 dan daftar objek Storage kosong.

## Apa yang tetap di audit

Audit tidak menyimpan nama tamu, token undangan, token QR, isi RSVP, nomor telepon, atau URL foto. Yang dipertahankan hanya waktu, ID Telegram aktor, jenis aksi, nama entitas, ID entitas, dan angka agregat. Saat acara dihapus permanen, audit per acara ikut terhapus karena relasi cascade; satu baris ringkasan dengan `project_id` kosong tetap ditulis agar penghapusan bisa dipertanggungjawabkan. Baris ringkasan itu juga dihapus setelah 24 bulan.

## Prosedur permintaan hapus dari tamu

1. Terima permintaan lewat bot atau perantara pemilik. Minta tautan undangan `/u/<token>`; jangan minta KTP, NIK, atau foto identitas.
2. Verifikasi token: `select id, project_id, nama, dihapus_pada from guests where token = $1;`. Token yang cocok dan belum dihapus dianggap bukti penguasaan undangan.
3. Cocokkan nama yang disebut pemohon dengan `guests.nama` tanpa menampilkannya kembali. Bila beda jauh, minta pemilik mengonfirmasi.
4. Bila token tidak ditemukan atau sudah dihapus, balas umum: "Bila tautan itu benar, data sudah tidak aktif." Jangan mengonfirmasi keberadaan tamu.
5. Jalankan soft delete dan tulis audit dengan `detail.cara = 'permintaan_tamu'` dalam 1×24 jam.
6. Balas dengan nomor tiket dan tenggat: "Data Anda sudah dinonaktifkan dan akan dihapus permanen paling lambat 30 hari, pada pembersihan bulanan berikutnya."
7. Purge berjalan pada cron bulanan; baris `guests` dihapus, lalu `rsvp` dan `checkins` ikut terhapus lewat cascade.
8. Catat penyelesaian di tiket tanpa menyalin nama, token, atau isi permintaan.

Bila pemilik dan tamu memberi instruksi berbeda, utamakan pemilik acara untuk data acara, kecuali permintaan datang langsung dari tamu yang tokennya sah. Permintaan hapus seluruh daftar tamu hanya dilayani lewat sesi pemilik.

## Jadwal pembersihan bulanan

Simpan blok berikut sebagai `scripts/retensi.sql` (buat sekali). Skrip ini hanya menghapus basis data; sapu yatim Storage dijalankan 30 menit setelahnya untuk membersihkan objek:

```sql
begin;
-- 1. Tamu yang sudah soft delete lebih dari 30 hari.
delete from guests
 where dihapus_pada < now() - interval '30 days';
-- 2. Acara selesai lebih dari 12 bulan, kecuali pesanan masih dalam masa 24 bulan.
delete from projects p
 where coalesce(
         (select max(s.mulai) from event_sessions s where s.project_id = p.id),
         p.created_at
       ) < now() - interval '12 months'
   and not exists (
         select 1 from orders o
          where o.project_id = p.id
            and o.status in ('lunas', 'menunggu_verifikasi')
            and o.dibuat_pada > now() - interval '24 months'
       );
-- 3. Audit lebih dari 24 bulan.
delete from audit where waktu < now() - interval '24 months';
-- 4. Kode masuk dan update bot yang sudah tidak berguna.
delete from login_codes where kedaluwarsa_pada < now() - interval '30 days';
delete from bot_updates where diterima < now() - interval '30 days';
commit;
vacuum (analyze) guests, audit;
```

Pasang cron pada tanggal 1 setiap bulan, pukul 01.15 UTC (08.15 WIB):

```
15 1 1 * * cd /opt/data/boardingpass && export DATABASE_URL="$(grep -m1 '^DATABASE_URL=' .env.local | cut -d= -f2-)" && psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f scripts/retensi.sql >> /var/log/nusainvite-retensi.log 2>&1
```

Sebelum menjalankan pertama kali, uji daftar calon dengan `select id, created_at from projects where created_at < now() - interval '12 months';` pada salinan basis data. Setelah cron berjalan, periksa log, jalankan `npm run uji:rls`, dan pastikan tidak ada objek Storage yatim dengan prosedur di `docs/ops/storage.md`. Penghapusan permanen tidak bisa dibatalkan; soft delete adalah satu-satunya jalur pemulihan.
