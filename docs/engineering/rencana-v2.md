# Rencana Kerja v2 — Nusainvite

Diperbarui: 7 Des 2026
Acuan keputusan: `docs/product/keputusan-v2.md`
Sifat: bertahap per lapisan. Setiap tahap berakhir dengan aplikasi yang masih bisa dijalankan
dan tes hijau — tidak ada tahap yang meninggalkan kode setengah jadi.

## Progres

| Fase | Isi | Status |
| --- | --- | --- |
| 1.1 | Migrasi skema (`admin_users`, slug, nomor meja, `ucapan`, `revisi`) | ✅ selesai — 8 tes |
| 1.2 | `lib/sandi.ts`, `lib/sesi-admin.ts`, `lib/auth-admin.ts`, script whitelist | ✅ selesai — 16 tes |
| 1.3 | `/masuk` dua tab, API masuk/keluar, shell `/dasbor` | ✅ selesai — diverifikasi lewat HTTP |
| 1.4 | `lib/undangan-admin.ts`, daftar/buat/detail undangan, tandai lunas | ✅ selesai — 9 tes |
| 1.5 | Tab isi konten: mempelai/teks, acara & sesi, galeri, amplop+QRIS, musik, tamu+nomor meja, ucapan | ✅ selesai — 12 tes |
| 1.6 | Terbitkan: slug wajib, `expires_at` 12 bulan, sapu berkas lama, tombol terbit | ✅ selesai — 9 tes |
| 2.1 | Kontrak `UndanganProps` + registry template + `tautanToken` | ✅ selesai — 16 tes |
| 2.2 | Template `boarding-pass` (9 layar) + `LayarGeser` landscape + pratinjau `/dasbor/template` | ✅ selesai — 19 tes |
| 2.3 | Template `biru` (adapter ke `TemaBiru`) + `bunga` baru + katalog 0013 | ✅ selesai — 14 tes |
| 2.4 | Rute `/{slug}` + `/{slug}/to/{token}` + aset foto/musik/QR + pengalihan `/u/` | ✅ selesai — 13 tes |
| 2.5 | Kirim ucapan dari halaman tamu (`/api/ucapan`) + perbaikan layar ucapan kosong | ✅ selesai — 9 tes |
| 3.1 | Persetujuan klien tanpa akun: `/p/<token>` semua template, setuju/revisi per bagian, tab Persetujuan | ✅ selesai — 13 tes |
| 3.2 | Tautan klien web→bot: kode sekali pakai, `/mulai KODE`, tombol di tab Persetujuan | ✅ selesai — 12 tes |
| 3.3 | Notifikasi admin ke Telegram | ✅ selesai — bot → semua admin (`tgAdmin`, 2c24140); jalur web `/p/<token>` setuju/revisi → `beriTahuAdmin` lewat `after()` (16 Des). RSVP **sengaja tidak** ke admin (sudah ke pemilik; admin banyak acara = spam). 7 tes `notifikasi-admin.test.ts` |
| 3.4 | Petugas lewat link akses per acara + scan QR | ✅ selesai — `lib/petugas-link.ts`, `/s/<token>`, `/api/petugas/*` (df27984); `tests/petugas-link.test.ts` |
| 3.5 | Arsip otomatis 12 bulan | ✅ selesai — `lib/arsip.ts` + cron bulanan `/api/cron/arsip` (2c24140); `tests/arsip.test.ts` |
| 3.6 | Katalog publik + demo | ✅ selesai — katalog statis di `app/page.tsx` + `/template` + `/demo/<kode>` (data contoh, bukan seed DB); `tests/katalog-template.test.ts` |
| 3.7 | `/app` jadi read-only | ✅ dilampaui — Mini App `/app` dihapus total (e032586) |

Catatan pelaksanaan:
- Tes suite sekarang **439** (16 Des 2026; sebelumnya 381, awalnya 228), typecheck bersih, lint 0 error, `next build` lulus.
- **Fitur klien di bot ternyata sudah ada** (`/rekap`, `/link`, `/pratinjau`, `/hubungi`,
  `/pengingat`, `/notif`, `/status`). Yang benar-benar kurang bukan perintahnya, melainkan
  **cara klien terhubung ke undangan**: admin membuat undangan di web, sedangkan fitur klien
  di bot mencari `members` — dan tidak ada mekanisme yang mengisi baris itu.
- **Jembatannya: kode sekali pakai** (migrasi `0014`, `lib/tautan-klien.ts`). Admin menekan
  "Buat kode undangan klien" di tab Persetujuan, kode ditampilkan sekali, klien menjalankan
  `/mulai KODE` di bot. Diverifikasi nyata: klien jadi anggota `peran=klien`, kode hangus,
  dan pemakaian kedua ditolak dengan pesan jelas.

### Keputusan keamanan kode klien

- **Hanya hash SHA-256 yang disimpan**, kode asli ditampilkan sekali. Kalau admin kehilangan
  kodenya, buat ulang — kode lama otomatis mati (`delete` sebelum insert).
- **Sekali pakai** lewat satu `UPDATE ... WHERE dipakai_pada is null RETURNING`, atomik
  terhadap dua orang yang mengetik bersamaan.
- **Huruf mirip angka dibuang** (`I O 0 1`) karena kode dikirim lewat chat dan dibaca manual.
- **Petugas tidak dinaikkan jadi klien**: `on conflict do nothing`, supaya menautkan akun
  tidak menambah hak akses yang tidak dimaksud admin.
- **Persetujuan klien tanpa akun sudah jalan.** Diverifikasi lewat HTTP: halaman `/p/<token>`
  200 dengan tombol Setuju + form revisi per bagian, revisi 2 bagian tersimpan dan tampil,
  status berubah jadi "menunggu perbaikan", hash salah ditolak dengan pesan tepat, dan
  setuju setelah revisi ditolak sampai pratinjau baru dikirim.

### Aturan yang dijaga di jalur token

- **Satu inti, dua pintu.** `setujuiInti()` melayani tombol Telegram dan tautan token, jadi
  aturan hash/versi tidak bisa menyimpang antara dua jalur.
- **`setuju_oleh` dicatat** (`telegram` / `pratinjau-token`) untuk audit.
- **Revisi mencabut persetujuan**, dan catatan disimpan **per bagian** di tabel `revisi`,
  bukan satu kolom teks. Admin melihatnya sebagai daftar tugas di tab Persetujuan.
- **Pratinjau sekarang mendukung semua template**, bukan hanya `biru` seperti versi lama.
- **Tautan pratinjau tetap dibuat walau bot belum dikonfigurasi**, supaya admin bisa
  mengirimnya manual lewat WhatsApp.

### Pengaman tautan pratinjau (dicek ulang 16 Des 2026)

- **Umur 14 hari** (`UMUR_PRATINJAU_HARI`, migrasi `0017`): halaman, foto, musik, setuju, dan
  revisi semuanya lewat `acaraDariTokenPratinjau`/`SARING_TOKEN`, jadi tautan kedaluwarsa
  ditolak di semua pintu.
- **Rotasi saat kirim ulang** (`putarTokenPratinjau` di `kirim-pratinjau`): tautan lama
  (bocor atau habis umur) langsung mati.
- **Pembatas laju** `pembatas.pratinjau` 10/menit per IP + 8 huruf awal token. Token 32+
  karakter acak sehingga menebak tidak realistis; pembatas ini lapisan tambahan.
- Sisa yang disadari: pembatas laju tersimpan di memori per instance (`lib/rate-limit.ts`).
  Ganti ke Upstash bila Vercel berjalan multi-instance dan ada tanda penyalahgunaan.
- Tes: `tests/persetujuan-token.test.ts` (kedaluwarsa 14 hari, putar token).
- `PUT` dihapus dari `/api/pratinjau`; pengiriman pratinjau dipindah ke
  `/dasbor/undangan/[id]/kirim-pratinjau` yang memakai `sesiAdminBaru`.
- **Tahap 2 selesai.** Tamu bisa membuka undangan, memilih template, RSVP, dan menulis ucapan.
  Diverifikasi lewat HTTP: ucapan tersimpan, tampil dengan nama tamu, pesan sukses muncul,
  ucapan kosong ditolak dengan pesan terbaca, token tak sah 400.

### Bug deadlock yang tertangkap fase 2.5

**Layar ucapan tidak pernah muncul di undangan baru.** Syaratnya `p.ucapan.length > 0`,
padahal satu-satunya cara mendapat ucapan adalah layar itu sendiri — tamu tidak punya tempat
menulis. Undangan yang baru terbit akan selamanya kosong ucapannya. Sekarang layar tampil bila
sudah ada ucapan **atau** tamu punya form untuk mengirim.

### Keputusan keamanan ucapan

- **Nama diambil dari data tamu, bukan input form.** Mencegah ucapan atas nama orang lain.
- **Token wajib**: ucapan selalu terikat satu undangan; tidak ada "dinding publik".
- **IP tidak disimpan mentah**, hanya SHA-256 dengan garam tetap, untuk mendeteksi spam massal.
- **Rate limit 5/menit** (lebih ketat dari RSVP 12/menit) karena ucapan tampil langsung tanpa
  moderasi.
- `aksiRsvp` dan `aksiUcapan` kini menunjuk rute berbeda; sebelumnya keduanya `/api/rsvp`,
  sehingga mengirim ucapan akan tersimpan sebagai RSVP.
- **Tiga template bisa dipilih dan dirender**: `boarding-pass`, `biru`, `bunga`.
  Diverifikasi lewat HTTP pada `/dasbor/template?kode=…`:
  boarding-pass → `bp-*`, biru → `tb-*`, bunga → `bg-*`, kode tak dikenal → pesan jelas.
- **`biru` memakai adapter, bukan ditulis ulang.** `TemaBiru` ~1200 baris; memindahkannya
  berisiko kehilangan detail tanpa manfaat. `kePropsTemaBiru()` memetakan `UndanganProps` ke
  bentuk lama, dan 10 tes mengunci pemetaan itu.

### Dua bug yang hanya tertangkap lewat verifikasi HTTP

1. **Props fungsi tidak bisa menyeberang ke client component.** Awalnya adapter mengirim
   `urlFoto`/`urlQr` (fungsi) ke `TemaBiru` yang ber-`'use client'` → **500**. Typecheck
   dan build sama-sama lulus karena tipenya benar; hanya render nyata yang gagal.
   Perbaikan: adapter tidak mengirim fungsi; template menurunkan `token` dari
   `tautan.foto('sampul')` dan `TemaBiru` menyusun URL sendiri seperti jalur lama.
2. **Fallback registry menyembunyikan kesalahan.** `templateUntuk()` sengaja jatuh ke
   template bawaan demi ketahanan runtime, tetapi di halaman pratinjau itu membuat kode
   tak dikenal tampil sebagai boarding pass. Halaman pratinjau sekarang mencari **persis**
   di registry dan menampilkan daftar kode yang tersedia bila tidak ketemu.
3. **Impor CSS relatif tidak diperiksa typecheck.** `'../[token]/tema-biru.css'` salah
   (berkasnya di `app/`), lolos `tsc` tetapi menggagalkan `next build`. Sekarang
   `'../../tema-biru.css'`.

### Rute publik (fase 2.4, masih berlaku)
- **Tamu bisa membuka undangan sungguhan.** Diverifikasi lewat HTTP pada data nyata:
  `/{slug}/to/{token}` 200 + nama tamu + nomor meja, `/{slug}` 200 (umum, tanpa nama),
  slug salah 404, `/u/<token>` 307 redirect ke alamat baru.

### Tiga jebakan yang tertangkap fase 2.4

1. **`'use client'` di modul bersama mematikan server component.** Saat menambahkan
   `TautanSalin` (butuh `onFocus`), aku menandai `ui.tsx` sebagai client. Akibatnya
   **4 tab dashboard jadi 500** (mempelai, acara, amplop, musik): semua ekspor modul
   `'use client'` menjadi client reference, dan `TabMempelai` memanggil `teks()` /
   `nilaiMempelai()` saat render di server. Tab yang tidak memakai fungsi itu tidak rusak —
   itulah kenapa gejalanya terlihat acak. Perbaikan: fungsi murni dipindah ke `format.ts`
   (tanpa `'use client'`), komponen interaktif ke berkas sendiri.
2. **Rute dinamis `app/[slug]` mengubah hasil lint.** Baseline 0 error menjadi 7 error
   `no-html-link-for-pages` karena `/privasi`, `/masuk`, dan `/api/tamu` kini terlihat
   seperti halaman dinamis. Tautan navigasi diganti `<Link>`; satu tautan unduhan CSV
   (`/api/tamu`) tetap `<a>` dengan `eslint-disable` beralasan.
3. **PGlite menahan instance lama.** Setelah mengubah data lewat skrip terpisah, dev server
   yang sudah jalan tetap memakai state lama sehingga semua rute baru 404. Perlu restart
   server, bukan sekadar reload halaman.

Catatan lain fase 2.4:
- Tautan tamu di tab Tamu dulu **terpotong** (`token.slice(0,8)…`) sehingga admin tidak
  bisa menyalinnya. Sekarang berupa kotak `readOnly` berisi URL utuh yang terpilih saat diklik.
- Ada tes flaky lama yang ikut ketemu: `sesi-admin.test.ts` mengganti karakter terakhir
  tanda tangan menjadi `'A'`; bila karakter itu memang sudah `'A'`, cookie uji identik dengan
  aslinya dan tes gagal acak (~1/64). Sekarang karakter dibalik, bukan diganti tetap.
- **Tes template TIDAK bisa ditulis sebagai `.test.tsx`.** `npm test` menjalankan
  `node --test "tests/**/*.test.ts"` pada Node 24, yang hanya men-strip tipe — JSX tidak
  diubah sehingga `renderToStaticMarkup` di berkas tes akan gagal parse. Karena itu:
  logika tampil dipisah ke `app/u/_template/layar.ts` (modul murni, diuji), dan markup nyata
  diverifikasi lewat HTTP ke `/dasbor/template`.
- **Alias `@/` tidak dikenal `node --test`.** Modul yang diimpor berkas tes harus memakai
  impor relatif. `app/u/_template/{layar,contoh,index}.ts` sudah memakai `../../../lib/...ts`.
- **`Date.now()` dilarang saat render.** Lint (`react-hooks` purity rule) menolaknya, dan
  alasannya benar: nilai berbeda antara server dan klien memicu hydration mismatch.
  Solusinya: `UndanganProps.sekarangIso` — waktu acuan ikut sebagai **data**, dan
  `HitungMundur` mulai dari `null` lalu diisi di `useEffect`.
- `app/u/_template/daftar.ts` wajib diimpor oleh halaman yang memakai registry. Tanpa itu
  registry kosong dan template tidak pernah dipakai — sempat terjadi dan tertangkap saat
  verifikasi HTTP (semua penanda `bp-*` TIDAK ditemukan).
- Pratinjau template ada di `/dasbor/template?kode=…&tamu=0|1`, memakai data contoh
  `app/u/_template/contoh.ts` (tanpa DB).
- **Tahap 1 selesai**: admin bisa masuk, membuat undangan + order, mengisi semua tab,
  menandai lunas, dan menerbitkan.
- **Template boarding-pass sudah bisa dilihat** di `/dasbor/template`, tetapi **belum tersambung
  ke halaman tamu**. Rute `/{slug}/to/{token}` baru dibuat di fase 2.4, jadi tamu masih memakai
  `/u/[token]` lama sampai itu selesai.
- Template baru (`biru`, `bunga`) **tidak** di-seed di migrasi 0011. Alasannya: bot menjual
  template dari tabel `templates`, jadi template hanya boleh aktif setelah komponen rendernya
  ada (fase 2.3). Menambah baris sekarang akan menjual undangan yang tidak bisa tampil.
- `scripts/tambah-admin.ts` memanggil `process.exit(0)` karena PGlite menahan proses tetap hidup.
- **Unggah berkas tidak lewat Server Action.** Dokumentasi Next yang dibundel menyatakan batas
  body Server Action **1 MB** (`node_modules/next/dist/docs/.../serverAction.md`), sedangkan
  foto boleh 3,5 MB. Karena itu unggah foto/musik memakai route handler
  `app/dasbor/undangan/[id]/unggah/route.ts` + komponen `FotoKecil` yang mengecilkan foto di
  browser dulu.
- `redirect()` di dalam Server Action ditulis sebagai deklarasi `function ...: never`, bukan
  arrow di dalam `const`; kalau tidak, TypeScript kehilangan penyempitan tipe setelah pemeriksaan.
- Simpan rekening hanya menyaring kunci `rekening`/`kado_alamat` supaya tab Amplop tidak
  menimpa teks dari tab Mempelai.
- **`terbitkan()` sekarang menolak undangan yang sudah diarsipkan.** Tanpa ini, admin bisa
  menghidupkan kembali undangan yang masa aktifnya berakhir hanya dengan menekan terbit.
- Masa aktif diisi `coalesce(expires_at, now() + 12 months)`: terbit ulang setelah revisi
  tidak memperpanjang masa aktif. Itu disengaja supaya perpanjangan jadi keputusan bisnis,
  bukan efek samping.
- `lib/terbit.ts` ikut menyapu `qris_path` lama; sebelumnya hanya musik dan foto galeri,
  sehingga gambar QRIS yang diganti akan tertinggal yatim di storage.
- Tes lama `acara.test.ts`, `musik.test.ts`, `isi.test.ts`, `persetujuan.test.ts` perlu `slug`
  di data awalnya karena slug sekarang wajib untuk terbit.

## Batasan global (berlaku di semua tahap)

1. **Tanpa `designConfig`, tanpa editor template.** Template = komponen React di
   `app/u/_template/<kode>.tsx`, menerima `UndanganProps`.
2. **Tanpa akun klien.** Klien hanya memegang link pratinjau bertoken.
3. **Semua akses DB lewat service role di server** (`lib/db.ts`). Tabel baru tetap
   `enable row level security` tanpa policy (deny-by-default).
4. **jsonb ditulis sebagai `$n::text::jsonb`**, dibaca lewat `bacaJson()`
   (bug double-encode di `docs/STATUS.md`).
5. **Satu harga Rp49.000, semua fitur.** Tidak ada pengecekan paket di kode.
6. **Undangan tampil hanya bila** `published_at` tidak null, `orders.status = 'lunas'`,
   dan `expires_at` belum lewat.
7. **Nama file & istilah Indonesia** mengikuti kode yang ada (`lib/acara.ts`, `lib/isi.ts`).
8. Setiap perubahan skema = satu file `supabase/migrations/NNNN_*.sql` baru, tidak mengedit
   migrasi lama.
9. Setiap tautan keluar wajib `https://` (pola `tautan()` di `lib/isi.ts`).
10. Perintah validasi sebelum menutup tugas:
    `npm run typecheck && npm run lint && npm test`.

---

# TAHAP 1 — Fondasi kerja admin

Selesai bila: admin bisa masuk lewat email + password, membuat order, mengisi seluruh konten
sebuah undangan, memilih template, dan menekan terbit (tanpa persetujuan klien dulu) sehingga
halaman tamu tampil.

## Fase 1.1 — Skema inti

**Tujuan:** semua kolom dan tabel yang dibutuhkan tahap 1–3 ada, tanpa menyentuh data lama.

**Berkas:**
- Create: `supabase/migrations/0011_admin_dan_slug.sql`
- Create: `supabase/migrations/0012_ucapan_dan_revisi.sql`
- Modify: `lib/db.ts` (tidak perlu diubah — migrasi otomatis dibaca PGlite)
- Test: `tests/skema-v2.test.ts`

`0011_admin_dan_slug.sql`:

```sql
-- 0011: akun admin email+password, slug publik, nomor meja, masa aktif.

create table if not exists admin_users (
  id            bigint generated by default as identity primary key,
  email         text not null unique,
  nama          text not null default '',
  kata_sandi    text not null,             -- scrypt: "scrypt$N$r$p$salt$hash"
  aktif         boolean not null default true,
  dibuat_pada   timestamptz not null default now(),
  masuk_terakhir timestamptz
);
alter table admin_users enable row level security;

alter table projects
  add column if not exists slug text,
  add column if not exists template_kode text not null default 'boarding-pass',
  add column if not exists expires_at timestamptz,
  add column if not exists diarsip_pada timestamptz,
  add column if not exists setuju_oleh text;

create unique index if not exists projects_slug_unik on projects (slug) where slug is not null;

alter table guests
  add column if not exists nomor_meja text not null default '',
  add column if not exists ucapan_hidden boolean not null default false;

create index if not exists guests_meja_idx on guests (project_id, nomor_meja);

-- Katalog template memakai tabel `templates` yang sudah ada (0004), bukan tabel baru:
-- kolom `kode`/`nama`/`deskripsi`/`harga`/`aktif` sudah cocok, cukup tambah urutan + demo.
alter table templates
  add column if not exists urutan int not null default 0,
  add column if not exists demo_slug text;

update templates set urutan = 0 where kode = 'boarding-pass';
```

> Catatan: baris `biru` dan `bunga` sengaja **tidak** di-`insert` di sini. Template hanya boleh
> masuk katalog setelah komponen rendernya ada (fase 2.3), karena `/template` di bot membaca
> tabel ini untuk dijual ke calon klien.

`0012_ucapan_dan_revisi.sql`:

```sql
-- 0012: buku ucapan dan catatan revisi per bagian dari halaman pratinjau.

create table if not exists ucapan (
  id          bigint generated by default as identity primary key,
  project_id  bigint not null references projects(id) on delete cascade,
  guest_id    bigint references guests(id) on delete set null,
  nama        text not null check (length(trim(nama)) between 1 and 80),
  pesan       text not null check (length(trim(pesan)) between 1 and 500),
  hidden      boolean not null default false,
  ip_hash     text not null default '',
  dibuat_pada timestamptz not null default now()
);
create index if not exists ucapan_project_idx on ucapan (project_id, dibuat_pada desc);
alter table ucapan enable row level security;

create table if not exists revisi (
  id          bigint generated by default as identity primary key,
  project_id  bigint not null references projects(id) on delete cascade,
  bagian      text not null check (bagian in ('mempelai','acara','galeri','amplop','musik','teks','template')),
  catatan     text not null check (length(trim(catatan)) between 1 and 500),
  status      text not null default 'terbuka' check (status in ('terbuka','selesai')),
  dibuat_pada timestamptz not null default now(),
  selesai_pada timestamptz
);
create index if not exists revisi_project_idx on revisi (project_id, status, dibuat_pada);
alter table revisi enable row level security;
```

**Tes** `tests/skema-v2.test.ts` — pola sama dengan `tests/dashboard.test.ts` (PGlite + loop
migrasi), lalu:

```ts
test('migrasi v2 memasang tabel dan kolom baru', async () => {
  const kolom = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns where table_name = 'projects'`);
  const nama = kolom.map((k) => k.column_name);
  for (const k of ['slug', 'template_kode', 'expires_at', 'diarsip_pada', 'setuju_oleh']) {
    assert.ok(nama.includes(k), `projects.${k} belum ada`);
  }
  const tabel = await db.query<{ table_name: string }>(
    `select table_name from information_schema.tables where table_schema = 'public'`);
  const t = tabel.map((x) => x.table_name);
  for (const x of ['admin_users', 'ucapan', 'revisi']) assert.ok(t.includes(x));
  const tmpl = await db.query<{ column_name: string }>(
    `select column_name from information_schema.columns where table_name = 'templates'`);
  assert.ok(tmpl.map((k) => k.column_name).includes('demo_slug'));
});

test('slug unik dan boleh null', async () => {
  await db.query(`insert into projects (owner_tg_id, slug) values (1, 'rani-dimas')`);
  await assert.rejects(() => db.query(`insert into projects (owner_tg_id, slug) values (2, 'rani-dimas')`));
  await db.query(`insert into projects (owner_tg_id, slug) values (3, null)`);
  await db.query(`insert into projects (owner_tg_id, slug) values (4, null)`);
});

test('ucapan menolak pesan kosong dan menerima hidden', async () => {
  await db.query(`insert into projects (id, owner_tg_id) values (10, 1)`);
  await assert.rejects(() => db.query(
    `insert into ucapan (project_id, nama, pesan) values (10, 'Budi', '   ')`));
  await db.query(`insert into ucapan (project_id, nama, pesan, hidden) values (10, 'Budi', 'Selamat!', true)`);
  const [u] = await db.query<{ hidden: boolean }>(`select hidden from ucapan where project_id = 10`);
  assert.equal(u.hidden, true);
});

test('revisi hanya menerima bagian yang dikenal', async () => {
  await db.query(`insert into projects (id, owner_tg_id) values (11, 1)`);
  await assert.rejects(() => db.query(
    `insert into revisi (project_id, bagian, catatan) values (11, 'warna', 'ganti')`));
  await db.query(`insert into revisi (project_id, bagian, catatan) values (11, 'galeri', 'tambah 2 foto')`);
});
```

Jalankan: `node --test tests/skema-v2.test.ts`.

## Fase 1.2 — Akun admin + sesi email/password

**Tujuan:** `admin_users` bisa diisi lewat script, sandi di-hash scrypt, dan sesi cookie
bertanda tangan dipakai semua route admin.

**Berkas:**
- Create: `lib/sandi.ts` — hash & verifikasi scrypt
- Create: `lib/sesi-admin.ts` — cookie sesi admin (HMAC-SHA256, 7 hari)
- Create: `lib/auth-admin.ts` — cek kredensial, catat `masuk_terakhir`
- Create: `scripts/tambah-admin.ts` — CLI whitelist
- Modify: `package.json` (skrip `admin:tambah`)
- Modify: `.env.example` (komentar `SESSION_SECRET` wajib ≥ 32 karakter)
- Test: `tests/sandi.test.ts`, `tests/sesi-admin.test.ts`

`lib/sandi.ts`:

```ts
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

const N = 16384, r = 8, p = 1, PANJANG = 64;

export function hashSandi(sandi: string, garam = randomBytes(16).toString('hex')): string {
  const h = scryptSync(sandi.normalize('NFKC'), garam, PANJANG, { N, r, p }).toString('hex');
  return `scrypt$${N}$${r}$${p}$${garam}$${h}`;
}

export function periksaSandi(sandi: string, tersimpan: string): boolean {
  const [jenis, n, rr, pp, garam, hash] = String(tersimpan || '').split('$');
  if (jenis !== 'scrypt' || !garam || !hash) return false;
  const h = scryptSync(sandi.normalize('NFKC'), garam, PANJANG, { N: Number(n), r: Number(rr), p: Number(pp) });
  const a = Buffer.from(hash, 'hex');
  return a.length === h.length && timingSafeEqual(a, h);
}

export function sandiCukupKuat(sandi: string): string | null {
  const s = String(sandi || '');
  if (s.length < 10) return 'Kata sandi minimal 10 karakter';
  if (!/[a-zA-Z]/.test(s) || !/[0-9]/.test(s)) return 'Kata sandi harus berisi huruf dan angka';
  return null;
}
```

`lib/sesi-admin.ts`:

```ts
import { createHmac, timingSafeEqual } from 'node:crypto';

export const COOKIE_ADMIN = 'nx_admin';
export type SesiAdmin = { id: string; email: string; nama: string; exp: number };

function tanda(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('base64url');
}

export function buatCookieAdmin(s: Omit<SesiAdmin, 'exp'>, secret: string, umurHari = 7): string {
  const isi = Buffer.from(JSON.stringify({ ...s, exp: Math.floor(Date.now() / 1000) + umurHari * 86400 }))
    .toString('base64url');
  return `${isi}.${tanda(isi, secret)}`;
}

export function bacaCookieAdmin(nilai: string | undefined, secret: string, sekarang = Math.floor(Date.now() / 1000)): SesiAdmin | null {
  if (!nilai || !secret) return null;
  const [isi, sig] = nilai.split('.');
  if (!isi || !sig) return null;
  const harap = tanda(isi, secret);
  const a = Buffer.from(sig), b = Buffer.from(harap);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const s = JSON.parse(Buffer.from(isi, 'base64url').toString('utf8')) as SesiAdmin;
    if (!s?.id || typeof s.exp !== 'number' || s.exp < sekarang) return null;
    return s;
  } catch { return null; }
}
```

`lib/auth-admin.ts`:

```ts
import type { Db } from './db';
import { periksaSandi } from './sandi.ts';

export type Admin = { id: string; email: string; nama: string };

/* Email dinormalkan huruf kecil. Pesan galat sengaja sama untuk email tidak ada dan sandi salah. */
export async function cekKredensial(db: Db, email: string, sandi: string): Promise<Admin | null> {
  const surel = String(email || '').trim().toLowerCase();
  if (!surel || !sandi) return null;
  const [a] = await db.query<{ id: string; email: string; nama: string; kata_sandi: string }>(
    `select id::text, email, nama, kata_sandi from admin_users where lower(email) = $1 and aktif`, [surel]);
  if (!a || !periksaSandi(sandi, a.kata_sandi)) return null;
  await db.query(`update admin_users set masuk_terakhir = now() where id = $1`, [a.id]);
  return { id: a.id, email: a.email, nama: a.nama };
}

export async function ambilAdmin(db: Db, id: string): Promise<Admin | null> {
  const [a] = await db.query<Admin>(
    `select id::text, email, nama from admin_users where id = $1 and aktif`, [id]);
  return a || null;
}
```

`scripts/tambah-admin.ts`:

```ts
import { getDb } from '../lib/db.ts';
import { hashSandi, sandiCukupKuat } from '../lib/sandi.ts';

/* npm run admin:tambah -- --email=admin@nusainvite.web.id --nama=Admin --sandi=Rahasia12345 */
const arg = Object.fromEntries(process.argv.slice(2).map((a) => {
  const [k, ...v] = a.replace(/^--/, '').split('=');
  return [k, v.join('=')];
}));
const email = String(arg.email || '').trim().toLowerCase();
const nama = String(arg.nama || '').trim();
const sandi = String(arg.sandi || '');
const galat = sandiCukupKuat(sandi);
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error('email tidak sah'); process.exit(1); }
if (galat) { console.error(galat); process.exit(1); }

const db = await getDb();
const [a] = await db.query<{ id: string }>(
  `insert into admin_users (email, nama, kata_sandi) values ($1, $2, $3)
   on conflict (email) do update set nama = excluded.nama, kata_sandi = excluded.kata_sandi, aktif = true
   returning id::text`,
  [email, nama, hashSandi(sandi)],
);
console.log(`Admin siap: ${email} (id ${a.id})`);
```

Tambahkan ke `package.json`:

```json
"admin:tambah": "node --env-file=.env.local scripts/tambah-admin.ts"
```

**Tes** `tests/sandi.test.ts`:

```ts
test('hash berbeda tiap kali, verifikasi tetap benar', () => {
  const a = hashSandi('Rahasia12345');
  const b = hashSandi('Rahasia12345');
  assert.notEqual(a, b);
  assert.equal(periksaSandi('Rahasia12345', a), true);
  assert.equal(periksaSandi('Rahasia12346', a), false);
  assert.equal(periksaSandi('Rahasia12345', 'rusak'), false);
});
test('sandi lemah ditolak', () => {
  assert.match(sandiCukupKuat('pendek')!, /minimal 10/);
  assert.match(sandiCukupKuat('semuahuruf')!, /huruf dan angka/);
  assert.equal(sandiCukupKuat('Rahasia12345'), null);
});
```

`tests/sesi-admin.test.ts`: cookie sah terbaca, tanda tangan diubah → null, `exp` lewat → null,
secret kosong → null.

`tests/auth-admin.test.ts`: email beda huruf besar tetap cocok, admin nonaktif ditolak, sandi
salah ditolak, `masuk_terakhir` terisi setelah berhasil.

## Fase 1.3 — Halaman masuk & keluar, ganti proteksi

**Tujuan:** `/masuk` memakai email + password; `/app` lama tetap hidup dengan sesi Telegram;
route admin baru memakai `sesiAdminBaru()`.

**Berkas:**
- Create: `app/masuk/FormMasuk.tsx` (client component, tanpa JS wajib)
- Modify: `app/masuk/page.tsx` — dua tab: "Email & sandi" (default) dan "Kode bot"
- Create: `app/api/auth/masuk/route.ts` — POST form, set cookie, redirect `/dasbor`
- Create: `app/api/auth/keluar/route.ts` — hapus cookie, redirect `/masuk`
- Create: `lib/admin-sekarang.ts` — `sesiAdminBaru()` membaca cookie `nx_admin` + cek DB
- Create: `app/dasbor/layout.tsx` — shell dashboard baru (sidebar, gaya nusainvite)
- Create: `app/dasbor/page.tsx` — ringkasan sementara (jumlah undangan, order belum lunas)
- Modify: `lib/rate-limit.ts` — tambah `masukAdmin: new PembatasLaju({ batas: 10, jendelaMs: 60_000 })`
- Test: `tests/masuk-admin.test.ts`

`app/api/auth/masuk/route.ts`:

```ts
import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { cekKredensial } from '@/lib/auth-admin';
import { buatCookieAdmin, COOKIE_ADMIN } from '@/lib/sesi-admin';
import { pembatas, kunciIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const f = await req.formData();
  const email = String(f.get('email') || '');
  const sandi = String(f.get('sandi') || '');
  const balik = (q: string) => NextResponse.redirect(new URL(`/masuk?${q}`, req.url), 303);

  if (!pembatas.masukAdmin.coba(`admin:${kunciIp(req)}`).boleh) return balik('err=' + encodeURIComponent('Terlalu banyak percobaan. Coba lagi sebentar.'));
  const secret = process.env.SESSION_SECRET || '';
  if (secret.length < 32) return balik('err=' + encodeURIComponent('Server belum dikonfigurasi (SESSION_SECRET).'));
  if (!dbSiap()) return balik('err=' + encodeURIComponent('Database belum dikonfigurasi.'));

  const admin = await cekKredensial(await getDb(), email, sandi);
  if (!admin) return balik('err=' + encodeURIComponent('Email atau kata sandi salah.'));

  const res = NextResponse.redirect(new URL('/dasbor', req.url), 303);
  res.cookies.set({
    name: COOKIE_ADMIN,
    value: buatCookieAdmin({ id: admin.id, email: admin.email, nama: admin.nama }, secret),
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 7 * 86400,
  });
  return res;
}
```

`lib/admin-sekarang.ts`:

```ts
import { cookies } from 'next/headers';
import { getDb, dbSiap } from './db';
import { bacaCookieAdmin, COOKIE_ADMIN } from './sesi-admin.ts';
import { ambilAdmin } from './auth-admin.ts';

/* Sesi admin v2 (email+sandi). Dicek ulang ke DB tiap request supaya menonaktifkan
   admin langsung berlaku. */
export async function sesiAdminBaru() {
  if (!dbSiap()) return null;
  const c = await cookies();
  const s = bacaCookieAdmin(c.get(COOKIE_ADMIN)?.value, process.env.SESSION_SECRET || '');
  if (!s) return null;
  const db = await getDb();
  const admin = await ambilAdmin(db, s.id);
  return admin ? { admin, db } : null;
}
```

`app/dasbor/layout.tsx` — wajib memanggil `sesiAdminBaru()` dan `redirect('/masuk')` bila null,
lalu merender sidebar dengan tautan: Ringkasan, Undangan, Tamu, Ucapan, Template, Pengaturan.

**Tes** `tests/masuk-admin.test.ts`: pakai `cekKredensial` langsung (tanpa HTTP) untuk tiga kasus
(email benar + sandi benar → admin, sandi salah → null, admin `aktif=false` → null), plus satu tes
bahwa `buatCookieAdmin` menghasilkan cookie yang terbaca `bacaCookieAdmin` dan cookie yang
dipalsukan ditolak. Uji HTTP penuh dicatat sebagai tugas manual di `docs/qa/uji-manual.md`.

## Fase 1.4 — Order dari dashboard (tanpa bot dulu)

**Tujuan:** admin bisa membuat undangan kosong + order, dan menandai lunas. Ini jalur darurat
supaya tahap 1 tidak menunggu bot.

**Berkas:**
- Create: `lib/undangan-admin.ts`
- Create: `app/api/dasbor/undangan/route.ts` (POST buat, GET daftar)
- Create: `app/api/dasbor/undangan/[id]/lunas/route.ts` (POST)
- Create: `app/dasbor/undangan/page.tsx` — tabel undangan + filter status
- Create: `app/dasbor/undangan/baru/page.tsx` — form buat (nama klien, WA, nama pasangan)
- Test: `tests/undangan-admin.test.ts`

`lib/undangan-admin.ts`:

```ts
import { randomBytes } from 'node:crypto';
import type { Db } from './db.ts';

const TERPAKAI = new Set([
  'app','api','masuk','dasbor','p','u','c','status','privasi','syarat','og','ikon','template',
  'admin','www','preview','pratinjau','petugas','tamu',
]);

export function slugDari(nama1: string, nama2: string, acak: () => string = () => randomBytes(2).toString('hex')): string {
  const bersih = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const dasar = `${bersih(nama1)}-${bersih(nama2)}`.replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 30);
  const inti = dasar || 'undangan';
  const calon = TERPAKAI.has(inti) ? `${inti}-${acak()}` : inti;
  if (calon.length < 3) return `${calon}-${acak()}`;
  return calon;
}

export type HasilBuat = { ok: true; projectId: number; slug: string } | { ok: false; alasan: string };

export async function buatUndangan(
  db: Db,
  input: { nama1: string; nama2: string; klienNama: string; klienWa?: string; templateKode?: string },
): Promise<HasilBuat> {
  const nama1 = input.nama1.trim().slice(0, 60);
  const nama2 = input.nama2.trim().slice(0, 60);
  const klien = input.klienNama.trim().slice(0, 80);
  if (nama1.length < 1 || nama2.length < 1) return { ok: false, alasan: 'nama kedua mempelai wajib diisi' };
  if (klien.length < 1) return { ok: false, alasan: 'nama klien wajib diisi' };

  const kode = input.templateKode || 'boarding-pass';
  const [t] = await db.query<{ kode: string }>(`select kode from templates where kode = $1 and aktif`, [kode]);
  if (!t) return { ok: false, alasan: 'template tidak dikenal' };

  let slug = slugDari(nama1, nama2);
  for (let i = 0; i < 6; i++) {
    const ada = await db.query(`select 1 from projects where slug = $1`, [slug]);
    if (ada.length === 0) break;
    slug = slugDari(nama1, nama2);
  }

  const draft = { nama1, nama2, tema: kode, tagline: 'The Wedding of' };
  const [p] = await db.query<{ id: string }>(
    `insert into projects (owner_tg_id, draft_config, slug, template_kode)
     values (0, $1::text::jsonb, $2, $3) returning id::text`,
    [JSON.stringify(draft), slug, kode],
  );
  await db.query(
    `insert into orders (project_id, kode, harga, status, nama)
     values ($1::bigint, $2, 49000, 'menunggu_bayar', $3)`,
    [p.id, kodePesananBaru(), klien],
  );
  await db.query(
    `insert into audit (project_id, aksi, entitas, entitas_id, detail) values ($1::bigint, 'undangan.buat', 'projects', $1::text, $2::text::jsonb)`,
    [p.id, JSON.stringify({ slug, template: kode, klien_wa: input.klienWa || '' })],
  );
  return { ok: true, projectId: Number(p.id), slug };
}

function kodePesananBaru(acak: () => string = () => randomBytes(5).toString('hex')): string {
  return `NI-${acak().slice(0, 5).toUpperCase()}`;
}
```

Catatan: `projects.owner_tg_id` diisi `0` untuk klien tanpa Telegram, karena kolomnya `not null`
dan semua query peran memakai `members`. Tidak ada query yang mengandalkan `owner_tg_id = tgId`
untuk acara baru.

**Tes** `tests/undangan-admin.test.ts`:

```ts
test('slug dibersihkan dan menghindari kata terpakai', () => {
  assert.equal(slugDari('Rani', 'Dimas', () => 'abcd'), 'rani-dimas');
  assert.equal(slugDari('Rani, S.Pd', 'Dimas & Co', () => 'abcd'), 'rani-s-pd-dimas-co');
  assert.equal(slugDari('Admin', 'App', () => 'abcd'), 'admin-app');
  assert.equal(slugDari('', '', () => 'abcd'), 'undangan');
  assert.equal(slugDari('App', '', () => 'abcd'), 'app-abcd');
});
test('buatUndangan membuat project + order menunggu bayar, slug unik', async () => {
  const a = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'Rani' });
  assert.equal(a.ok, true);
  const b = await buatUndangan(db, { nama1: 'Rani', nama2: 'Dimas', klienNama: 'Rani' });
  assert.equal(b.ok, true);
  assert.notEqual(a.ok && a.slug, b.ok && b.slug);
  const [o] = await db.query<{ status: string; harga: number }>(`select status, harga from orders where project_id = $1`, [a.ok && a.projectId]);
  assert.equal(o.status, 'menunggu_bayar');
  assert.equal(Number(o.harga), 49000);
});
test('template tidak dikenal ditolak', async () => {
  assert.equal((await buatUndangan(db, { nama1: 'A', nama2: 'B', klienNama: 'C', templateKode: 'x' })).ok, false);
});
```

## Fase 1.5 — Halaman isi konten per undangan

**Tujuan:** satu tempat kerja admin untuk mengisi semua konten, memakai ulang `lib/isi.ts`
dan `lib/acara.ts` yang sudah ada dan teruji.

**Berkas:**
- Create: `app/dasbor/undangan/[id]/page.tsx` — tab: Informasi, Acara, Mempelai, Galeri, Amplop, Musik, Tamu, Ucapan, Statistik, Terbit
- Create: `app/dasbor/undangan/[id]/TabInformasi.tsx`
- Create: `app/dasbor/undangan/[id]/TabMempelai.tsx` — form `rakitIsi` (mempelai1/2, tagline, quote, dresscode, protokol, parkir, turut, kisah, quote penutup)
- Create: `app/dasbor/undangan/[id]/TabAcara.tsx` — `tambahSesi`, `ubahSesi`, `hapusSesi`
- Create: `app/dasbor/undangan/[id]/TabGaleri.tsx` — unggah banyak (satu per simpan), hapus, keterangan
- Create: `app/dasbor/undangan/[id]/TabAmplop.tsx` — rekening + QRIS (unggah `qris_path`)
- Create: `app/dasbor/undangan/[id]/TabMusik.tsx` — `simpanMusik`/`hapusMusik`
- Create: `app/dasbor/undangan/[id]/Template.tsx` — pilih `template_kode`
- Create: `app/api/dasbor/undangan/[id]/isi/route.ts` — memakai `rakitIsi` + `simpanIsi`
- Create: `app/api/dasbor/undangan/[id]/acara/route.ts`
- Create: `app/api/dasbor/undangan/[id]/template/route.ts`
- Create: `app/api/dasbor/undangan/[id]/unggah/route.ts`
- Modify: `lib/isi.ts` — tambah `qris_path` ke slot foto tunggal (`SLOT_FOTO.qris = 'qris_path'`)
- Modify: `lib/unggah.ts` — tidak perlu (periksaFoto sudah cukup)
- Test: `tests/isi-qris.test.ts`

`app/api/dasbor/undangan/[id]/isi/route.ts` — salinan pola `app/api/isi/route.ts` dengan tiga
perbedaan: sesi dari `sesiAdminBaru()`, `projectId` dari `params.id` (divalidasi `Number`),
dan redirect ke `/dasbor/undangan/{id}?tab=mempelai&ok=...`.

**Tes** `tests/isi-qris.test.ts`:

```ts
test('qris_path disimpan sebagai foto tunggal dan bisa dihapus', () => {
  assert.ok((DAFTAR_SLOT as string[]).includes('qris'));
  const f = new FormData();
  const r = rakitIsi(f, [], null, { lama: { qris: '1/0/a.jpg' }, baru: { qris: '1/0/b.jpg' } });
  assert.equal(r.ok, true);
  assert.equal(r.ok && r.set.qris_path, '1/0/b.jpg');
  assert.deepEqual(r.ok && r.dibuang, ['1/0/a.jpg']);

  const f2 = new FormData();
  f2.set('hapus_qris', '1');
  const r2 = rakitIsi(f2, [], null, { lama: { qris: '1/0/b.jpg' }, baru: {} });
  assert.equal(r2.ok && r2.hapus.includes('qris_path'), true);
  assert.deepEqual(r2.ok && r2.dibuang, ['1/0/b.jpg']);
});
```

## Fase 1.6 — Terbitkan (tanpa syarat persetujuan, sementara)

**Tujuan:** tombol terbit di dashboard memakai `terbitkan()` yang sudah ada, dengan tambahan
`expires_at` dan pemeriksaan slug.

**Berkas:**
- Modify: `lib/acara.ts` — di `terbitkan()`: tolak bila `slug` null; set `expires_at = now() + interval '12 months'` saat pertama terbit
- Create: `app/api/dasbor/undangan/[id]/terbit/route.ts`
- Modify: `tests/acara.test.ts` — tambah tes `expires_at` dan slug

Perubahan inti `terbitkan()`:

```ts
const [p] = await db.query<{ draft_config: unknown; ada_sesi: string; slug: string | null; expires_at: string | null }>(
  `select draft_config, slug, expires_at::text,
          (select count(*)::text from event_sessions where project_id = $1) as ada_sesi
     from projects where id = $1`, [projectId]);
if (!p) return { ok: false, alasan: 'acara tidak ditemukan' };
if (!p.slug) return { ok: false, alasan: 'slug publik belum diatur' };
// ...pemeriksaan lama (lunas, nama, sesi, bolehTerbit)...
await db.query(
  `update projects
      set published_config = draft_config,
          published_at = coalesce(published_at, now()),
          expires_at = coalesce(expires_at, now() + interval '12 months')
    where id = $1`, [projectId]);
```

**Tes tambahan** di `tests/acara.test.ts`:

```ts
test('terbit menolak bila slug belum ada', async () => {
  await siapkanTanpaSlug();
  assert.match((await terbitkan(db, 1) as { alasan: string }).alasan, /slug/);
});
test('terbit pertama mengisi expires_at 12 bulan dan tidak berubah saat terbit ulang', async () => {
  await siapkanLengkap();
  await terbitkan(db, 1);
  const [a] = await db.query<{ expires_at: string }>(`select expires_at::text from projects where id = 1`);
  await terbitkan(db, 1);
  const [b] = await db.query<{ expires_at: string }>(`select expires_at::text from projects where id = 1`);
  assert.equal(a.expires_at, b.expires_at);
  const bulan = (new Date(a.expires_at).getTime() - Date.now()) / (30 * 86400000);
  assert.ok(bulan > 11.5 && bulan < 12.5);
});
```

**Gerbang tahap 1:** admin bisa masuk, membuat undangan, mengisi semua tab, memilih template,
dan menekan terbit. Halaman tamu belum ada (fase 3.4), jadi verifikasi visual memakai
`/app/pratinjau` yang sudah ada sampai template baru siap.

---

# TAHAP 2 — Halaman tamu & template komponen

Selesai bila: tamu membuka `/{slug}/to/{token}`, melihat undangan boarding pass landscape yang
bisa digeser per layar, mengirim RSVP dan ucapan, dan admin melihatnya.

## Fase 2.1 — Kontrak props template

**Berkas:**
- Create: `lib/undangan-props.ts`
- Create: `app/u/_template/index.ts` — registry `templateUntuk(kode)`
- Modify: `lib/undangan.ts` — `ambilUndangan()` ikut memilih `g.nomor_meja`, tambahkan ke tipe `guest` dan `susunProps`
- Test: `tests/undangan-props.test.ts`

`lib/undangan-props.ts`:

```ts
import type { Acara, Sesi } from './undangan.ts';

export type TamuProps = {
  nama: string;
  kategori: string;
  nomorMeja: string;
  qrUrl: string | null;      // null bila tamu belum RSVP hadir
};

export type UcapanProps = { id: string; nama: string; pesan: string; dibuatPada: string };

export type UndanganProps = {
  acara: Acara;
  sesi: Sesi[];
  tamu: TamuProps | null;            // null = kunjungan tanpa token (undangan umum)
  rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
  ucapan: UcapanProps[];
  tautan: { slug: string; musik: string | null; qr: string | null; foto: (slot: string, n?: number) => string };
  bisaRsvp: boolean;                 // false bila batas RSVP lewat atau sesi kosong
};

/* Murni: rakit props dari hasil ambilUndangan + konteks tautan. Tanpa DB, mudah diuji. */
export function susunProps(
  u: {
    acara: Acara;
    sesi: Sesi[];
    rsvp: Record<string, { status: 'hadir' | 'tidak'; jumlah: number }>;
    guest: { nama: string; kategori: string; kuota: number; qrToken: string | null } | null;
    nomorMeja?: string;
  },
  tautan: UndanganProps['tautan'],
  ucapan: UcapanProps[] = [],
  sekarang: Date = new Date(),
): UndanganProps {
  const lewat = u.acara.batasRsvp ? new Date(u.acara.batasRsvp) < sekarang : false;
  return {
    acara: u.acara,
    sesi: u.sesi,
    tamu: u.guest
      ? {
          nama: u.guest.nama,
          kategori: u.guest.kategori,
          nomorMeja: u.nomorMeja || '',
          qrUrl: u.guest.qrToken ? tautan.qr : null,
        }
      : null,
    rsvp: u.rsvp,
    ucapan,
    tautan,
    bisaRsvp: !lewat && u.sesi.length > 0,
  };
}
```

**Tes** `tests/undangan-props.test.ts`: `susunProps()` mengubah hasil `ambilUndangan()` menjadi
`UndanganProps` dengan `qrUrl` null bila `qrToken` null dan `bisaRsvp` false saat `batasRsvp`
lewat. (Fungsi `susunProps` ditaruh di `lib/undangan-props.ts`, murni, tanpa DB.)

## Fase 2.2 — Template `boarding-pass` (konversi tema lama) + layout landscape swipe

**Berkas:**
- Create: `app/u/_template/boarding-pass.tsx` — server component, menerima `UndanganProps`
- Create: `app/u/_template/geser.tsx` — client component `LayarGeser` (scroll-snap horizontal + tombol kiri/kanan + indikator)
- Create: `app/u/_template/boarding-pass.css`
- Test: `tests/template-boarding.test.tsx` (render statis via `renderToStaticMarkup`)

`LayarGeser` — inti pengalaman landscape:

```tsx
'use client';
import { useRef, useState } from 'react';

export function LayarGeser({ judul, layar }: { judul: string; layar: { nama: string; isi: React.ReactNode }[] }) {
  const [aktif, setAktif] = useState(0);
  const induk = useRef<HTMLDivElement>(null);
  const ke = (i: number) => {
    const el = induk.current; if (!el) return;
    el.scrollTo({ left: el.clientWidth * i, behavior: 'smooth' });
    setAktif(i);
  };
  return (
    <div className="geser">
      <div className="geser-layar" ref={induk}
        onScroll={(e) => {
          const el = e.currentTarget;
          setAktif(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
        }}>
        {layar.map((l, i) => (
          <section className="geser-halaman" key={l.nama} aria-label={l.nama} aria-hidden={i !== aktif}>
            {l.isi}
          </section>
        ))}
      </div>
      <div className="geser-nav" role="tablist" aria-label={judul}>
        {layar.map((l, i) => (
          <button key={l.nama} role="tab" aria-selected={i === aktif} onClick={() => ke(i)}>
            {i + 1}. {l.nama}
          </button>
        ))}
      </div>
    </div>
  );
}
```

CSS wajib: `.geser-layar { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; }`,
`.geser-halaman { min-width: 100%; scroll-snap-align: start; }`, tinggi `100dvh`, dan
`@media (orientation: portrait)` menampilkan ajakan memutar HP (bukan memaksa).

Daftar layar template boarding: Cover → Mempelai → Acara → Countdown → Kisah → Galeri →
Amplop → RSVP → Ucapan.

**Tes** `tests/template-boarding.test.tsx`:

```ts
test('boarding menampilkan nama tamu, nomor meja, dan sesi', () => {
  const html = renderToStaticMarkup(<TemplatBoarding {...propsContoh({ nama: 'Budi Santoso', nomorMeja: 'Meja 7' })} />);
  assert.match(html, /Budi Santoso/);
  assert.match(html, /Meja 7/);
  assert.match(html, /Akad/);
});
test('tanpa tamu, teks personal tidak muncul dan tidak ada QR', () => {
  const html = renderToStaticMarkup(<TemplatBoarding {...propsContoh(null)} />);
  assert.doesNotMatch(html, /Meja 7/);
  assert.doesNotMatch(html, /data-qr/);
});
test('galeri kosong tidak merender bagian galeri', () => {
  const html = renderToStaticMarkup(<TemplatBoarding {...propsContoh(undefined, { galeri: [] })} />);
  assert.doesNotMatch(html, /Galeri/);
});
```

## Fase 2.3 — Template `biru` (konversi `TemaBiru.tsx`) dan `bunga` (baru)

**Berkas:**
- Create: `app/u/_template/biru.tsx` — pindahkan isi `app/u/[token]/TemaBiru.tsx`, ganti props dari `Undangan` ke `UndanganProps`
- Create: `app/u/_template/bunga.tsx` — template baru (serif, ornamen bunga statis, tanpa animasi berat)
- Modify: `app/u/[token]/TemaBiru.tsx` — hapus setelah konversi (dipindah, bukan disalin)
- Test: `tests/template-biru.test.tsx`, `tests/template-bunga.test.tsx`

Aturan konversi: semua akses `u.acara.*` tetap, semua `u.guest.*` menjadi `u.tamu?.*` dengan
fallback `''`. Tidak ada perubahan perilaku lain.

## Fase 2.4 — Rute tamu baru

**Berkas:**
- Create: `app/[slug]/page.tsx` — undangan umum (tanpa token), `dynamic = 'force-dynamic'`
- Create: `app/[slug]/to/[token]/page.tsx` — undangan personal
- Create: `lib/undangan-publik.ts` — `ambilPerSlug(db, slug)`, `ambilPerSlugToken(db, slug, token)`
- Modify: `app/u/[token]/page.tsx` — redirect 308 ke `/{slug}/to/{token}` bila ketemu
- Create: `app/[slug]/to/[token]/qr/route.ts` — pindahkan dari `app/u/[token]/qr/route.ts`
- Create: `app/[slug]/to/[token]/musik/route.ts`
- Create: `app/[slug]/to/[token]/foto/[slot]/route.ts` — pindahkan dari `app/u/[token]/foto/[n]/route.ts`; peta `SLOT` ditambah `qris`, dan `Acara` mendapat `qrisPath`
- Create: `app/[slug]/tidak-ada/page.tsx` — halaman "undangan tidak ditemukan"
- Test: `tests/undangan-publik.test.ts`

`lib/undangan-publik.ts`:

```ts
export async function ambilPerSlug(db: Db, slug: string) {
  if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(slug)) return null;
  const [p] = await db.query<{ id: string; published_config: unknown; published_at: string | null; expires_at: string | null; template_kode: string; diarsip_pada: string | null }>(
    `select id::text, published_config, published_at::text, expires_at::text, template_kode, diarsip_pada::text
       from projects where slug = $1`, [slug]);
  if (!p || !p.published_at || p.diarsip_pada) return null;
  if (p.expires_at && new Date(p.expires_at) < new Date()) return null;
  const konfig = bacaJson<Record<string, unknown>>(p.published_config);
  if (!konfig) return null;
  const [lunas] = await db.query<{ n: string }>(
    `select count(*)::text n from orders where project_id = $1 and status = 'lunas'`, [p.id]);
  if (Number(lunas.n) === 0) return null;
  return { projectId: Number(p.id), konfig, templateKode: p.template_kode, acara: susunAcara(konfig) };
}
```

`ambilPerSlugToken` memanggil `ambilUndangan()` yang sudah ada (token tetap sumber kebenaran),
lalu memverifikasi `project.slug === slug` supaya token dari acara lain tidak bisa dipakai
di slug yang salah.

**Tes** `tests/undangan-publik.test.ts` (PGlite): slug tidak ada → null; belum terbit → null;
order belum lunas → null; `expires_at` lewat → null; `diarsip_pada` terisi → null; slug valid +
terbit + lunas → data; token acara lain di slug yang salah → null; slug dengan huruf besar → null.

## Fase 2.5 — RSVP, ucapan, analitik kunjungan

**Berkas:**
- Create: `lib/ucapan.ts` — `tambahUcapan`, `daftarUcapan`, `sembunyikanUcapan`
- Create: `app/api/ucapan/route.ts` — POST publik (token) + rate limit
- Modify: `app/api/rsvp/route.ts` — ganti `token` tetap, tambah penulisan `metrik` (sudah ada)
- Create: `app/api/kunjungan/route.ts` — catat `buka_undangan` dengan `guest_id`
- Modify: `lib/undangan.ts` — catat `dibuka_pada` (sudah ada kolomnya, belum dipakai untuk analytics per tamu)
- Create: `app/dasbor/undangan/[id]/TabUcapan.tsx` + `app/api/dasbor/undangan/[id]/ucapan/route.ts` (PATCH hidden, DELETE)
- Create: `app/dasbor/undangan/[id]/TabStatistik.tsx` — total buka, tren 7/30/90 hari, tabel tamu sudah membuka
- Test: `tests/ucapan.test.ts`, `tests/analitik.test.ts`

`lib/ucapan.ts`:

```ts
export type Ucapan = { id: string; nama: string; pesan: string; dibuatPada: string; hidden: boolean };

const bersih = (v: unknown, maks: number) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, maks);

export async function tambahUcapan(
  db: Db,
  input: { projectId: number | string; guestId?: string | null; nama: string; pesan: string; ipHash?: string },
): Promise<{ ok: true; ucapan: Ucapan } | { ok: false; alasan: string }> {
  const nama = bersih(input.nama, 80);
  const pesan = String(input.pesan ?? '').trim().slice(0, 500);
  if (nama.length < 1) return { ok: false, alasan: 'nama wajib diisi' };
  if (pesan.length < 1) return { ok: false, alasan: 'ucapan tidak boleh kosong' };
  const [u] = await db.query<{ id: string; dibuat_pada: string }>(
    `insert into ucapan (project_id, guest_id, nama, pesan, ip_hash)
     values ($1, $2, $3, $4, $5) returning id::text, dibuat_pada::text`,
    [input.projectId, input.guestId ?? null, nama, pesan, input.ipHash || ''],
  );
  return { ok: true, ucapan: { id: u.id, nama, pesan, dibuatPada: u.dibuat_pada, hidden: false } };
}

export async function daftarUcapan(db: Db, projectId: number | string, batas = 100): Promise<Ucapan[]> {
  return db.query<Ucapan>(
    `select id::text, nama, pesan, dibuat_pada::text as "dibuatPada", hidden
       from ucapan where project_id = $1 and hidden = false
      order by dibuat_pada desc limit $2`, [projectId, batas]);
}

export async function sembunyikanUcapan(db: Db, projectId: number, id: string, hidden: boolean): Promise<boolean> {
  const [r] = await db.query<{ id: string }>(
    `update ucapan set hidden = $3 where id = $1 and project_id = $2 returning id::text`, [id, projectId, hidden]);
  return Boolean(r);
}
```

**Tes** `tests/ucapan.test.ts`: pesan kosong ditolak; nama dirapikan spasinya; `daftarUcapan`
tidak mengembalikan yang `hidden`; `hidden` bisa dibalik; ucapan dengan `guestId` yang sudah
dihapus tetap ada (`on delete set null`).

**Tes** `tests/analitik.test.ts`: `catatMetrik` dengan `buka_undangan` + `guest_id` lalu query
`metrik` mengembalikan baris per tamu; `ringkasMetrik` menghitung total per nama.

**Gerbang tahap 2:** tamu bisa membuka undangan, geser layar, RSVP, dan menulis ucapan; admin
melihat ucapan dan statistik kunjungan. Persetujuan klien belum ada — terbit masih manual.

---

# TAHAP 3 — Persetujuan klien, bot, petugas, rilis

Selesai bila: klien menyetujui lewat link, bot melayani order, petugas scan QR lewat link
per acara, dan undangan diarsipkan otomatis setelah 12 bulan.

## Fase 3.1 — Pratinjau & persetujuan tanpa akun

**Berkas:**
- Modify: `lib/persetujuan.ts` — `setujuiLewatToken(db, { token, hashAwal, oleh })` tanpa `tgId`
- Modify: `app/p/[token]/page.tsx` — tombol "Setuju" dan form "Minta revisi" per bagian
- Create: `app/api/pratinjau/setuju/route.ts`
- Create: `app/api/pratinjau/revisi/route.ts`
- Modify: `lib/acara.ts` — `terbitkan()` wajib `bolehTerbit()` (hapus jalur sementara tahap 1)
- Test: `tests/persetujuan-token.test.ts`

`setujuiLewatToken` — sama seperti `setujui()`, tanpa cek `adalahKlien`; sebagai gantinya token
pratinjau adalah bukti. Simpan `setuju_oleh = 'pratinjau-token'` dan `hashDraft` harus sama.

```ts
export async function setujuiLewatToken(db: Db, a: { token: string; hashAwal: string; oleh: string }) {
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(a.token || '')) return { ok: false as const, alasan: 'tautan tidak sah' };
  const [p] = await db.query<{ id: string; pratinjau_hash: string | null; pratinjau_dikirim_pada: string | null; revisi_lebih_baru: boolean | null }>(
    `select id::text, pratinjau_hash, pratinjau_dikirim_pada::text,
            (revisi_pada is not null and pratinjau_dikirim_pada is not null and revisi_pada > pratinjau_dikirim_pada) as revisi_lebih_baru
       from projects where pratinjau_token = $1`, [a.token]);
  if (!p) return { ok: false as const, alasan: 'tautan pratinjau tidak ditemukan' };
  if (!p.pratinjau_hash || !p.pratinjau_dikirim_pada) return { ok: false as const, alasan: 'belum ada pratinjau yang dikirim' };
  if (p.revisi_lebih_baru) return { ok: false as const, alasan: 'kamu sudah meminta revisi; tunggu pratinjau baru' };
  if (p.pratinjau_hash.slice(0, 16) !== String(a.hashAwal || '').slice(0, 16)) return { ok: false as const, alasan: 'pratinjau sudah tidak berlaku' };
  if ((await hashDraft(db, Number(p.id))) !== p.pratinjau_hash) return { ok: false as const, alasan: 'isi sudah berubah; tunggu pratinjau baru' };
  await db.query(`update projects set setuju_hash = $2, setuju_pada = now(), setuju_oleh = $3 where id = $1`, [p.id, p.pratinjau_hash, a.oleh]);
  await db.query(`insert into audit (project_id, aksi, entitas, entitas_id) values ($1::bigint, 'acara.setuju', 'projects', $1::text)`, [p.id]);
  return { ok: true as const };
}
```

Revisi per bagian menulis ke `revisi` (bukan satu kolom), dan tetap memanggil `mintaRevisi()`
supaya persetujuan lama dicabut.

**Tes** `tests/persetujuan-token.test.ts`: token salah → gagal; belum dikirim → gagal; hash lama
setelah kirim ulang → gagal; setuju benar → `statusPersetujuan` = `disetujui`; `setuju_oleh` =
`pratinjau-token`; setelah revisi → setuju ditolak sampai pratinjau baru.

## Fase 3.2 — Bot untuk klien

**Berkas:**
- Modify: `lib/bot.ts` — hapus dari `PERINTAH_ADMIN_SAJA` perintah klien yang tetap ada; tambah handler
- Create: `lib/bot-klien.ts` — `/pesan`, `/status`, `/bayar`, `/pratinjau`, `/rekap`
- Modify: `lib/menu.ts` — menu klien
- Modify: `tests/bot.test.ts` — tes perintah klien
- Test: `tests/bot-klien.test.ts`

Aturan: bot **tidak** membuat acara, tidak menambah tamu, tidak menerbitkan. Perintah
`/buat /sesi /tamu /terbit /tema /petugas` dibalas "Bagian ini dikerjakan admin" (perilaku
sekarang dipertahankan, tetapi daftarnya dirapikan dan didokumentasikan).

**Tes** `tests/bot-klien.test.ts`: `/pesan boarding-pass` membuat order `menunggu_bayar` dan
membalas kode + harga Rp49.000; order kedua saat masih ada order aktif ditolak; `/status`
menampilkan status terakhir; `/rekap` untuk acara belum terbit membalas pesan yang tepat.

## Fase 3.3 — Notifikasi admin (bukan klien)

**Berkas:**
- Modify: `lib/notifikasi.ts` — tambah `beriTahuAdmin(db, teks)` memakai `admin_users` + env
  `ADMIN_TG_ID`
- Modify: `app/api/rsvp/route.ts` — kirim ke admin, bukan hanya pemilik
- Modify: `app/api/pratinjau/*` — beri tahu admin saat klien setuju/revisi
- Test: `tests/notifikasi-admin.test.ts`

```ts
/* Admin saat ini punya ID Telegram dari env; admin baru (email) tidak punya.
   Notifikasi hanya terkirim bila ADMIN_TG_ID diisi. */
export async function beriTahuAdmin(db: Db, teks: string, opsi: { fetchImpl?: typeof fetch } = {}): Promise<boolean> {
  const token = tokenBot();
  const tg = Number(process.env.ADMIN_TG_ID);
  if (!token || !Number.isInteger(tg) || tg <= 0) return false;
  try {
    const r = await kirimPesan(token, { chat_id: tg, text: teks, parse_mode: 'HTML' }, { fetchImpl: opsi.fetchImpl, timeoutMs: 6000 });
    return Boolean((r as { ok?: boolean })?.ok);
  } catch { return false; }
}
```

**Tes** `tests/notifikasi-admin.test.ts`: tanpa `ADMIN_TG_ID` → false tanpa memanggil fetch;
dengan env → satu panggilan ke chat yang benar.

## Fase 3.4 — Petugas lewat link per acara

**Berkas:**
- Create: `supabase/migrations/0013_akses_petugas.sql`
- Create: `lib/akses-petugas.ts`
- Create: `app/petugas/[token]/page.tsx` — memvalidasi token, set cookie, redirect ke `/petugas/scan`
- Create: `app/petugas/scan/page.tsx` — daftar sesi, ScanQR (`app/app/ScanQR.tsx` dipakai ulang)
- Create: `app/api/petugas/checkin/route.ts`
- Create: `app/dasbor/undangan/[id]/TabPetugas.tsx` + `app/api/dasbor/undangan/[id]/petugas/route.ts`
- Modify: `lib/undangan.ts` — `checkin()` menerima `petugasTgId` 0 untuk link akses (kolom `petugas_tg_id` bigint not null, jadi isi `0`)
- Test: `tests/akses-petugas.test.ts`

```sql
-- 0013: link akses petugas per acara. Token disimpan sebagai hash; bisa dicabut.
create table if not exists akses_petugas (
  id          bigint generated by default as identity primary key,
  project_id  bigint not null references projects(id) on delete cascade,
  label       text not null default '',
  token_hash  text not null unique,
  dibuat_pada timestamptz not null default now(),
  dicabut_pada timestamptz
);
create index if not exists akses_petugas_project_idx on akses_petugas (project_id) where dicabut_pada is null;
alter table akses_petugas enable row level security;
```

`lib/akses-petugas.ts` — `buatAksesPetugas(db, projectId, label)` mengembalikan token mentah
sekali (32 byte base64url) + menyimpan SHA-256; `petugasDariToken(db, token)` mengembalikan
`{ projectId, aksesId }` bila belum dicabut; `cabutAkses(db, projectId, aksesId)`.

**Tes** `tests/akses-petugas.test.ts`: token mentah tidak tersimpan di DB (cari di kolom
`token_hash`); token benar → projectId; token salah → null; dicabut → null; dua acara tidak
saling silang.

## Fase 3.5 — Arsip otomatis 12 bulan

**Berkas:**
- Create: `lib/arsip.ts` — `arsipkanKedaluwarsa(db, sekarang)` menandai `diarsip_pada`
- Create: `app/api/cron/arsip/route.ts` — pola `app/api/cron/rekap/route.ts` (Bearer `CRON_SECRET`)
- Modify: `vercel.json` — tambah cron `{ "path": "/api/cron/arsip", "schedule": "0 18 * * *" }`
- Test: `tests/arsip.test.ts`

`arsipkanKedaluwarsa` hanya menyentuh yang `published_at is not null`, `expires_at < now()`,
dan `diarsip_pada is null`. Data tidak dihapus. Halaman tamu sudah menolak `diarsip_pada`
lewat `ambilPerSlug`.

**Tes** `tests/arsip.test.ts`: undangan kedaluwarsa ditandai; yang belum kedaluwarsa tidak;
idempoten (dua kali jalan, hitungan kedua 0); setelah diarsip, `ambilPerSlug` → null dan
`ambilUndangan` (token) menolak.

## Fase 3.6 — Katalog publik dan demo

**Berkas:**
- Modify: `app/page.tsx` — landing: 3 kartu template dari tabel `templates`, demo bisa diklik, harga Rp49.000, tombol order ke bot
- Create: `app/template/[kode]/page.tsx` — daftar template + link demo
- Create: `scripts/seed-demo.ts` — membuat satu undangan demo terbit per template, `slug = demo-<kode>`
- Modify: `lib/pesanan.ts` — `daftarTemplate()` urut `urutan, id` dan sertakan `demo_slug`
- Test: `tests/katalog.test.ts`

**Tes** `tests/katalog.test.ts`: hanya template `aktif` yang tampil; urut `urutan`; `demo_slug`
null tidak menghasilkan tautan mati; harga yang ditampilkan Rp49.000 (satu sumber konstanta
`HARGA = 49000` di `lib/pesanan.ts`).

## Fase 3.7 — `/app` menjadi read-only

**Berkas:**
- Modify: `app/app/page.tsx` — hapus form/aksi; tab Ringkasan, Tamu (lihat), Check-in, Acara (lihat); tambah tautan "buka dashboard web"
- Modify: `app/app/semua/page.tsx` — daftar acara read-only + tombol buka `/dasbor/undangan/{id}`
- Modify: `app/api/acara`, `app/api/isi`, `app/api/tema`, `app/api/musik`, `app/api/foto` — tolak permintaan tulis dari sesi Telegram (410 dengan pesan "kelola di dashboard web")
- Modify: `tests/mode-uji.test.ts`, `tests/dashboard-tahap1.test.ts` — sesuaikan
- Test: `tests/app-readonly.test.ts`

**Tes** `tests/app-readonly.test.ts`: route tulis mengembalikan 410 untuk sesi admin Telegram;
route baca tetap 200; `/app` tidak memuat `<form`.

---

## Peta berkas akhir (yang baru vs yang dihapus)

**Baru (inti):** `lib/sandi.ts`, `lib/sesi-admin.ts`, `lib/auth-admin.ts`, `lib/admin-sekarang.ts`,
`lib/undangan-admin.ts`, `lib/undangan-publik.ts`, `lib/undangan-props.ts`, `lib/ucapan.ts`,
`lib/akses-petugas.ts`, `lib/arsip.ts`, `lib/bot-klien.ts`,
`app/u/_template/{index.ts,geser.tsx,boarding-pass.tsx,biru.tsx,bunga.tsx}`,
`app/dasbor/**`, `app/[slug]/**`, `app/petugas/**`, `app/template/[kode]/page.tsx`.

**Dihapus:** `app/u/[token]/TemaBiru.tsx` (dipindah ke `app/u/_template/biru.tsx`),
handler tulis di `app/api/acara|isi|tema|musik|foto` (diganti route dashboard),
`lib/admin.ts` → tetap dipakai untuk `ADMIN_TG_ID` notifikasi saja (jangan dihapus).

**Tidak boleh muncul kembali:** folder `template-admin`, `SectionOrderPanel`, `ornamentDragOverlay`,
`designConfig`, `ornamentExclusions`, komponen drag-and-drop apa pun.

## Urutan commit yang disarankan

1. `docs: keputusan produk v2 + rencana kerja`
2. `feat(db): skema admin, slug, ucapan, revisi, akses petugas`
3. `feat(auth): login admin email+sandi, script whitelist`
4. `feat(dasbor): shell, daftar undangan, buat undangan + order`
5. `feat(dasbor): isi konten per undangan (mempelai, acara, galeri, amplop, musik)`
6. `feat(undangan): kontrak props + template boarding, biru, bunga`
7. `feat(undangan): rute /{slug} dan /{slug}/to/{token}`
8. `feat(ucapan): simpan, tampil, moderasi + analitik kunjungan`
9. `feat(persetujuan): setuju/revisi lewat link pratinjau`
10. `feat(bot): perintah klien order/status/rekap + notifikasi admin`
11. `feat(petugas): link akses per acara + scan QR`
12. `feat(arsip): cron 12 bulan`
13. `feat(katalog): landing, demo template, harga`
14. `refactor(app): Mini App jadi read-only`

## Risiko dan penangkal

| Risiko | Penangkal |
| --- | --- |
| Dua jalur auth (cookie admin + cookie Telegram) | Semua route baru hanya lewat `sesiAdminBaru()`; `/app` read-only sehingga tidak ada logika tulis ganda |
| Link pratinjau jadi kunci | Token 32 byte acak, hash-nya yang disimpan, tidak bisa ditebak; persetujuan hanya berlaku untuk `pratinjau_hash` yang sama |
| Ucapan spam karena langsung tampil | Rate limit per IP hash (12/menit) + tombol sembunyikan; pertimbangkan captcha hanya bila muncul spam nyata |
| Foto hilang saat ganti (dipakai versi terbit) | Pola `dipakaiTerbit` di `app/api/isi/route.ts` dipertahankan di route dashboard |
| `expires_at` mematikan undangan yang masih dipakai | Arsip butuh cron berjalan; `/status` menampilkan waktu cron terakhir (sudah ada pola di `app/status`) |
| jsonb double-encode | Semua tulis jsonb pakai `$n::text::jsonb`, sudah dicatat di `docs/STATUS.md` |
| Migrasi 0011+ belum dijalankan di Supabase | `npm run migrate` wajib sebelum deploy; `vercel-build` sudah memanggilnya |
