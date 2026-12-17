# Rencana UI/UX dashboard admin

Hasil grill 2026-12-12. Menggantikan rencana 5 Des 2026 (yang masih menganggap dashboard di Telegram; sekarang dashboard web `/dasbor`, masuk dengan email + sandi).

Status: **T1 selesai (12 Des 2026, commit 57f7c52)**, **T2 selesai (12 Des 2026, commit 7674de3)**, **T3 selesai (12 Des 2026, commit f97e70d)**.

## Masalah yang diselesaikan

- Beranda hanya berisi angka, tidak memberi tahu apa yang harus dikerjakan.
- Editor undangan punya 9 tab sejajar; tidak jelas mana yang wajib dan mana yang sudah selesai.
- Simpan memuat ulang halaman dan pesan muncul di atas; di HP posisi gulir hilang.
- Tamu ditambah satu per satu, tidak bisa diedit/dihapus, link dikirim manual.

## Prinsip

- Pemakai: hanya admin (satu orang). Istilah boleh ringkas, tanpa panduan pemula.
- HP dulu; di laptop dua kolom dengan sidebar.
- Gaya sekarang dirapikan: navy `#14233B`, emas `#F2A93B`, latar krem `#FAF9F5`, mode terang saja.
- Komponen bersama (tombol, kartu, input, chip, toast, dialog) menggantikan gaya inline per halaman.
- Teks minimal 15px di HP, area ketuk minimal 44px.

## Navigasi

- HP: menu bawah **Beranda · Acara · Pesanan**.
- Laptop: menu yang sama sebagai sidebar kiri.
- Template dan Keluar pindah ke menu profil.

## Beranda: "Perlu dikerjakan"

- Kartu tugas urut paling mendesak: bukti bayar masuk → revisi klien → siap terbit → acara H≤7 → data belum lengkap.
- Satu tombol aksi per kartu.
- Angka ringkasan dikecilkan di bawah.
- Bukti bayar diproses langsung dari kartu: foto bukti (ketuk untuk memperbesar), nominal, kode.
  - **Lunas**: dialog konfirmasi → acara dibuat → klien diberi kabar lewat bot.
  - **Tolak**: pilih alasan cepat (nominal kurang / foto tidak jelas / lainnya) → terkirim ke klien lewat bot.

## Daftar Acara

- Kartu urut tanggal acara (terdekat di atas): nama mempelai, tanggal + H-n, status (Draf / Menunggu ACC / Terbit), progres langkah (mis. 3/7).
- Kolom cari dan chip filter **Aktif · Selesai · Arsip**.

## Editor satu acara

### Kepala

- Nama mempelai · H-n · chip status.
- Satu tombol "aksi berikutnya" yang berubah sesuai tahap: Kirim pratinjau ke klien → Terbitkan → Salin link.
- Menu ⋯: buka halaman tamu, kode order, harga, template, ganti alamat (slug), arsip.

### Isi undangan (langkah bercentang)

Mempelai → Acara & sesi → Galeri → Amplop → Musik → Pratinjau & ACC → Terbit.

- Tiap langkah bertanda ✓ selesai / ○ wajib belum / opsional.
- Ketuk langkah untuk membuka layar isiannya, simpan, kembali ke daftar.

### Kelola tamu (kartu angka)

Tamu · Petugas · Ucapan, mis. "120 tamu · 45 RSVP · 8 ucapan baru".

### Syarat terbit

Order lunas + nama kedua mempelai + ≥1 sesi + **ACC klien**.
Ada tombol kecil "Terbitkan tanpa ACC" dengan dialog konfirmasi untuk keadaan darurat.

### Simpan

- Tombol Simpan menempel di bawah layar, aktif hanya saat ada perubahan.
- Setelah simpan: toast "Tersimpan", posisi tidak berubah.
- Peringatan bila meninggalkan halaman sebelum menyimpan.

### Pratinjau

- HP: tombol "Lihat pratinjau" membuka layar penuh; tutup kembali ke posisi semula.
- Laptop: panel pratinjau di kanan, diperbarui setelah Simpan.

## Tamu

- Tombol WhatsApp per tamu: membuka WhatsApp dengan pesan + link pribadi tamu; tamu yang sudah dikirimi ditandai ✓.
- Tempel daftar sekaligus: satu nama per baris, opsional `Nama | kuota | nomor HP`; tampil pratinjau sebelum disimpan.
- Edit dan hapus per tamu (nama, kuota, meja).
- Cari nama + filter: belum dikirim / belum RSVP / hadir / tidak hadir.
- Template pesan WhatsApp per acara dengan `{nama}`, `{link}`, `{tanggal}`; template terpisah untuk pengingat RSVP.

## Konfirmasi bertingkat

| Aksi | Cara |
|---|---|
| Hapus satu item (tamu, sesi, petugas) | Toast "Dihapus · Urungkan" 5 detik |
| Terbitkan, Tolak pembayaran | Dialog konfirmasi |
| Hapus massal / semua tamu | Ketik nama acara |

## Di luar cakupan

Halaman check-in petugas (scan QR hari H, getar, offline) dirancang di grill terpisah setelah pilot.

## Tahap

1. **Kerangka**: komponen bersama, menu bawah/sidebar, beranda "Perlu dikerjakan" + Lunas/Tolak, daftar Acara.
2. **Editor**: langkah bercentang, simpan + toast, kepala editor, pratinjau, ACC wajib.
3. **Tamu**: WhatsApp per tamu, tempel massal, edit/hapus, cari/filter, template pesan.

Tiap tahap diuji di lebar HP, lalu ditanyakan ke pemilik sebelum commit/deploy.

## Catatan T1

- Gaya bersama di `app/dasbor/dasbor.css` (kelas `ds-`), komponen di `app/dasbor/_ui/` (`komponen.tsx` server, `klien.tsx` client: menu, toast, dialog).
- Data beranda/daftar di `lib/acara-dasbor.ts` (tes: `tests/acara-dasbor.test.ts`). "Disetujui" = hash ACC cocok dengan draf sekarang, sama dengan `bolehTerbit`.
- Pesan `?ok=`/`?err=` kini tampil sebagai toast di semua halaman /dasbor; editor masih punya `<Pesan>` lama (dibuang di T2).
- Foto bukti lewat `/dasbor/bukti/[kode]` (getFile Telegram, token tidak ke browser).
- Acara dengan order batal tidak tampil di daftar Acara.

## Catatan T2

- Editor `/dasbor/undangan/[id]`: tanpa `?tab=` = ringkasan (kepala + aksi berikutnya, langkah bercentang, kartu Tamu/Petugas/Ucapan); `?tab=<layar>` = satu layar isian. Nama parameter tetap `tab` karena route unggah/kirim-pratinjau/tamu/petugas mengarah balik dengan `?tab=`.
- Aksi berikutnya & "Terbitkan tanpa ACC": fungsi murni `aksiBerikut`/`bolehTanpaAcc` di `lib/acara-dasbor.ts` (dites). Terbit biasa kini WAJIB ACC (`olehAdmin: false`); tanpa ACC hanya lewat dialog.
- Simpan: `FormSimpan` (`_ui/klien.tsx`) memanggil server action yang mengembalikan `{ok, pesan}` → toast, posisi tetap, tombol menempel aktif saat ada perubahan, peringatan saat keluar (beforeunload + klik tautan).
- Nama panggilan pindah ke layar Mempelai; alamat (slug) pindah ke layar Alamat (menu ⋯); layar Acara tinggal batas RSVP + sesi.
- Pratinjau admin: `/dasbor-pratinjau/[id]` (di luar kerangka dashboard, tanpa token klien supaya status tidak jadi "Menunggu ACC"). Satu-satunya rute yang boleh di-iframe, dan hanya oleh situs sendiri (`next.config.ts`). Musik draf lewat `/dasbor/undangan/[id]/musik`.
- Belum: unggah foto/QRIS/musik masih memuat ulang halaman (FormUnggah); hapus sesi/musik memakai konfirmasi, belum toast Urungkan; arsip & ganti template belum ada di menu ⋯.

## Catatan T3

- Migrasi `0021_tamu_wa.sql`: `guests.hp`, `wa_dikirim_pada`, `wa_diingatkan_pada`; `projects.pesan_wa`, `pesan_pengingat` (null = teks bawaan).
- Logika murni: `lib/pesan-wa.ts` (template, `{nama} {link} {tanggal} {pasangan}`, nomor 08… → 62…, tautan wa.me) dan `lib/tempel-tamu.ts` (pengurai tempel `Nama | kuota | HP`, dipakai browser untuk pratinjau dan server untuk simpan). DB: `lib/tamu.ts` (`ubahTamu`, `hapusTamu`/`pulihkanTamu` = hapus lunak, `hapusSemuaTamu`, `tempelTamu`, `tandaiWa`, `daftarTamuAdmin`). Tes: `tests/tamu-wa.test.ts`.
- Layar `?tab=tamu`: `TabTamu.tsx` (server) + `TamuKlien.tsx` (cari, saring, kartu tamu, tempel, hapus semua). Tombol WA: belum dikirim → undangan; sudah dikirim & belum RSVP → pengingat; sudah RSVP → kirim ulang. Tautan WA memakai link token tamu (`/{slug}/to/{token}`), bukan link nama (nama ganda bisa ambigu).
- Toast kini bisa membawa tombol Urungkan (`tampilkanToast(teks, gagal, urungkan)`, 5 dtk).
- Kotak "Pengingat tamu" lama (salin daftar + batas 3 hari) dan rute `pengingat/` dibuang dari dashboard; `lib/pengingat.ts` tetap dipakai bot.
- Tempel massal: kuota bawaan 2, nama yang sudah ada dilewati, maks. 300 baris.

## Catatan sisa T2 (12 Des 2026)

- Unggah tanpa muat ulang: `FormUnggah` membaca `?ok=`/`?err=` dari URL akhir redirect, menampilkan toast, memasang ulang isi form (pemilih berkas kosong), lalu `router.refresh()`. Gagal = berkas tetap terpilih.
- `HapusUrungkan` (`_ui/klien.tsx`): dengan `pulihkan` → hapus langsung + Urungkan memulihkan (musik: berkas tetap di storage, `pulihkanMusikAksi` memasangnya lagi). Tanpa `pulihkan` → item disembunyikan, server baru menghapus saat toast hilang tanpa Urungkan (sesi: hapus permanen ikut RSVP). Toast menjalankan `lalu` saat habis waktu, diketuk, diganti toast lain, unmount, atau `pagehide` (upaya terbaik; bila tab mati mendadak, sesi tidak terhapus).
- Menu ⋯: "Ganti template" (`?tab=template`, `gantiTemplate` → hanya `draft.tema`, butuh ACC ulang; `terbitkan` kini menyalin `draft.tema` ke `projects.template_kode` bila template aktif) dan "Arsipkan / Keluarkan dari arsip" (`aturArsip` di `lib/arsip.ts`, dialog konfirmasi). Tes di `tests/acara.test.ts`.
- Belum dicek di browser: server dev lain sedang jalan di port 3100 (Next menolak server kedua di folder yang sama).

## Redesign v2 (grill 16 Des 2026)

Menggantikan prinsip "gaya sekarang dirapikan / mode terang saja" di atas untuk dashboard.

**Keputusan**
- Redesign visual. Framework: **shadcn/ui + Radix + Tailwind**, ikon **lucide-react**, animasi **motion** (sudah terpasang). Font tetap **system-ui**.
- Warna brand dimodernkan: navy `#14233B`, emas `#F2A93B` hanya untuk aksi utama, latar netral bersih, kartu berbayang tipis.
- Terang dulu, **siap gelap**: token ditulis berpasangan light/dark, yang dipoles & dites hanya terang.
- Cakupan Tailwind/shadcn **hanya `/dasbor` + `/masuk`**. Halaman tamu, `/p/<token>`, katalog, template undangan TIDAK disentuh (preflight jangan bocor).
- Motion untuk: daftar & hapus-urungkan (AnimatePresence + layout), dialog/sheet/toast, langkah editor & progres, transisi antar layar (fade + geser ±8px, ≤180ms, mati saat reduced-motion, tidak menunda data).
- Navigasi: HP menu bawah (Beranda · Acara · Pesanan); laptop sidebar shadcn yang bisa diciutkan + palet perintah **Ctrl+K**.
- Tamu: tabel data di laptop (sort, filter Hadir/Tidak/Belum, pilih banyak → kirim WA), kartu di HP.
- Tetap: teks ≥15px di HP, area ketuk ≥44px, `FormNatif` untuk route POST native, logika `lib/` tidak berubah.

**Task** (branch `redesign-dasbor`, merge per layar)
- [x] R0 Cek kecocokan (16 Des 2026). Hasil:
  - Cocok: tailwindcss + `@tailwindcss/postcss` 4.3.5 (resmi di `next/dist/docs/01-app/01-getting-started/11-css.md`), shadcn CLI 4.24.1 (Tailwind v4), radix-ui peer `react ^19.0`.
  - Masalah: Next tidak melepas stylesheet saat navigasi (`11-css.md`, "Good to know" Global CSS), jadi impor Tailwind di `app/dasbor/layout.tsx` akan bocor ke halaman tamu/template.
  - **Keputusan: dua root layout** (dikerjakan di R2). `app/(admin)/layout.tsx` (html/body sendiri, impor `tailwind.css`) berisi `dasbor/` + `masuk/`; `app/(publik)/layout.tsx` (impor `ui.css` seperti sekarang) berisi semua halaman lain. `api/`, `og/`, `icon.tsx`, `apple-icon.tsx`, `manifest.ts` tetap di `app/`. Metadata/viewport bersama di satu modul. Pindah antar grup = muat ulang penuh (`route-groups.md`), jadi CSS mustahil bocor; URL tidak berubah. Perbaiki 3 impor relatif `../` yang rusak saat pindah.
  - **Transisi R3-R8:** layar lama tetap mengimpor `ui.css` + `dasbor.css` di grup admin; preflight Tailwind aktif tapi berada di `@layer base`, jadi CSS lama (tanpa layer) tetap menang. Cek sekilas layar lama tiap merge; `ui.css` dilepas dari grup admin di R9.
- [x] R1 Prototipe HTML 3 layar (Beranda "Perlu dikerjakan", Editor acara, Tamu), versi HP + laptop, dibagikan sebagai artifact → **persetujuan user**.
- [x] R2 Fondasi (16 Des 2026). Tailwind 4.3.5 + shadcn (`components.json`, komponen di `components/ui/`, `cn` di `components/utils.ts`). Token light/dark + warna status (`sukses`, `info`, `peringatan`, `bahaya`, `netral`) di `app/(admin)/tailwind.css`, hanya diimpor root layout admin (dicek: halaman publik tidak memuatnya). Kerangka di `app/(admin)/dasbor/_kerangka/` (sidebar bisa diciutkan ≥768px, bilah atas + menu bawah di HP, palet Ctrl+K); transisi layar di `dasbor/template.tsx`; preset motion `components/gerak.ts` (MotionConfig reducedMotion=user di kerangka). `sidebar.tsx` shadcn dipecah jadi `sidebar.tsx` + `sidebar-menu.tsx` (batas 400 baris); `use-mobile` pakai useSyncExternalStore. Toast lama tetap jalan; `Toaster` sonner dipasang untuk layar baru. Kelas kerangka lama di `dasbor.css` (`.ds-atas`, `.ds-menu`, `.ds-badan`, `.ds-profil`) tidak terpakai lagi, dihapus di R9.
- [x] R3 Beranda (17 Des 2026). `dasbor/page.tsx` + `dasbor/_beranda/` (`kartu.tsx` server, `aksi.tsx` dialog shadcn untuk Lunas/Tolak/Terbitkan/foto bukti, `gaya.ts`). HP: kartu terpisah; laptop (lg): satu kartu berbaris + kolom kanan "Acara terdekat" dan ringkasan (acara aktif, bukti baru, menunggu ACC). Server action & `lib/` tidak berubah. Beda dari prototipe karena datanya belum ada: kutipan revisi → jumlah catatan, "38 tamu belum dikirimi"/Kirim WA → tanggal + Cek tamu, "RSVP pekan ini" → menunggu ACC. Lebar kolom v2 lewat `.ds-isi:has(> .ds-v2)` di `dasbor.css`; latar krem lama masih dari `.ds` (beres di R9). Dicek di browser 390 & 1280 px, dialog Tolak/Lunas, dan Tolak sungguhan di data lokal.
- [x] R4 Editor acara.
  - [x] R4a Kerangka (17 Des 2026). `undangan/[id]/page.tsx` + `Kepala.tsx`, `Langkah.tsx`, `Pratinjau.tsx` (bingkai HP xl, layar penuh di HP), `KartuAksi.tsx` (teks + `TombolAksi` + `TerbitTanpaAcc`), `MenuLagi.tsx` v2. Ringkasan: kartu progres + aksi, "Isi undangan" bercentang, 3 angka kelola tamu. Layar isian laptop: kolom langkah 220px | isian | pratinjau 270px (pratinjau tidak tampil di Tamu/Petugas/Ucapan). `Konfirmasi` v2 (`_beranda/aksi.tsx`) dapat `variant`; `TombolNatif` dapat `className`. Perbaikan: `.ds-isi:has(> .ds-v2)` tidak pernah cocok (halaman dibungkus motion.div), jadi kolom v2 tadinya tetap 840px; sekarang `:has(.ds-v2)`. Dicek di browser 1286 & 502 px.
  - [x] R4b Isian tab (17 Des 2026). Primitif v2 di `undangan/[id]/ui.tsx` (`INPUT`, `LABEL`, `GRID2/3`, `ITEM`, `Kotak` ber-`@container`, `Catatan`); grid ikut lebar kotak (container query), jadi baris sesi tidak terpotong lagi di kolom sempit. `FormSimpan`/`TombolSalin` dapat `varian` (tanpa = gaya lama untuk Pesanan/TamuKlien), `HapusUrungkan` dapat `v2`, `Konfirmasi` v2 menerima URL + input tersembunyi, `TombolKirim` dapat `className`. Semua tab editor + Terbit/Alamat/Template + `FormUnggah`/`PemilihBerkas`/`TautanSalin` tanpa inline style/`ds-*`; foto mempelai dipecah ke `FotoMempelai.tsx`. Dicek di browser 1536 px (semua layar) + simpan sesi sungguhan; **tampilan HP belum dicek di browser** (jendela tidak bisa dikecilkan), cek saat R5.
- [x] R5 Tamu (17 Des 2026). `TamuKlien.tsx` diganti `DaftarTamu.tsx` (cari, saring, urut Nama/Meja/RSVP/WA, 50 per halaman), `AksiTamu.tsx` (`TombolWa`, panel `UbahTamu`, `AntreanWa`), `FormTamu.tsx` (`Laci` = Sheet kanan/bawah, isian, tempel, hapus semua via Dialog), `tamu-data.ts` (tipe + aturan murni). Tabel vs kartu memakai container query (`@2xl` kolom isian), bukan lebar layar, karena di laptop 1024 px kolomnya ±480 px. Pilih banyak (tabel saja): **Kirim WA bergiliran** (browser hanya membuka satu chat per klik; dialog antrean dengan Lewati) dan **hapus massal + Urungkan** (`hapusBanyakTamu`/`pulihkanBanyakTamu`). Kolom WhatsApp menampilkan "Terkirim 10 Des"/"Diingatkan …" (`dikirimPada` dari `wa_dikirim_pada`, tanpa migrasi). Dicek di browser 1536 px (pilih, antrean, hapus+Urungkan, panel Ubah) + kolom sempit 360 px disimulasikan; tampilan HP sungguhan (Sheet dari bawah, menu bawah) belum.
- [ ] **Gerbang:** order uji produksi (`docs/qa/uji-manual.md` §0), dijalankan setelah merge ke `main` (17 Des) supaya yang teruji UI v2.
- [x] R6 Daftar acara (17 Des 2026). `undangan/page.tsx` v2: kepala seperti Beranda, cari (`Input` + ikon, GET `?q=`), saring Aktif/Selesai/Arsip jadi segmen tautan (`aria-current`), baris = ubin H-n + nama/tanggal + chip status/Belum lunas/revisi + progres langkah (disembunyikan untuk Terbit/Arsip, sama dengan Beranda). HP kartu terpisah, laptop (lg) baris dalam satu kartu. `ChipStatus`/`Chip` v2 diekspor dari `[id]/Kepala.tsx`, `Progres` dari `[id]/Langkah.tsx`; `ChipStatus`/`Progres` lama di `_ui/komponen.tsx` kini tak terpakai (hapus di R9). Dicek di browser 1086 & 502 px (tanpa geser horizontal) + keadaan kosong pencarian. Gerbang uji produksi ditunda atas keputusan user (menunggu `.env.backup`).
- [x] R7 Pesanan + bukti bayar (17 Des 2026). `pesanan/page.tsx` v2 (kepala, cari kode/nama/template lewat GET `?q=` disaring di halaman dengan batas 200, segmen Semua/Bukti masuk/Belum bayar/Lunas/Batal yang bisa digeser di HP) + `pesanan/BarisPesanan.tsx` (foto bukti atau ubin status, kode + chip, nominal, catatan, aksi). Lunas/Tolak/Terbitkan/foto memakai dialog v2 dari `_beranda/aksi.tsx`; Batalkan jadi dialog `Konfirmasi` + isian alasan (dulu `<details>`). Server action tidak berubah. `Konfirmasi`/`TolakBukti`/`FotoBukti` lama di `_ui/` kini tak terpakai di layar mana pun (hapus di R9). Dicek di browser 502 px (tanpa geser horizontal, dialog Batalkan) dan 1280 px lewat iframe `srcdoc`; baris "Bukti masuk" belum dilihat di browser karena data lokal tidak punya bukti (komponennya sama dengan Beranda).
- [x] R8 `/masuk` (17 Des 2026). `masuk/page.tsx` tanpa inline style: kartu `bg-card` di latar `bg-sidebar`, `Input` shadcn (44px), tombol `buttonVariants` lewat `TombolNatif` (POST native `/api/auth/masuk` tetap), galat `role=alert` warna `bahaya`. Judul tab jadi "Masuk · Nusainvite" (dulu dobel). Dicek di browser 1186 px: galat sandi salah + login sungguhan ke `/dasbor`; lebar HP belum (jendela tidak bisa dikecilkan), tata letaknya satu kolom `max-w-[380px]`.
- [x] R9 Bersih-bersih (17 Des 2026). `dasbor.css` dihapus dan `ui.css` tidak lagi dimuat di grup admin (hanya `tailwind.css`; `.nx-lompat` + `:focus-visible` pindah ke sana). Dua layar yang belum v2 ikut diubah: `undangan/baru` (kartu isian, `INPUT`/`SELECT`, `TombolProses` jadi `className` + `animate-spin`) dan `template` (segmen tautan; kotak pratinjau diberi `contain: layout paint` karena `main.tb` template ber-`position: fixed` dan tadinya menutupi seluruh layar). Toast lama digaya ulang dengan Tailwind (logika `tampilkanToast`/Urungkan tetap). Dihapus: `_ui/bukti.tsx`, `Konfirmasi` lama, `Chip`/`ChipStatus`/`Progres` lama, cabang gaya `ds-*` di `FormSimpan`/`TombolSalin`/`TombolKirim`/`TombolNatif`/`HapusUrungkan` (prop `kelas`, `kelasTombol`, `gaya`, `v2`), penanda `ds-v2`. Pembungkus isi kerangka jadi `div` (SidebarInset sudah `<main>`). Inline style tersisa hanya lebar progres dinamis (`Langkah.tsx`, `FormUnggah.tsx`). axe-core (wcag2a/aa, 21aa, 22aa) di 502 px: **0 pelanggaran** di Beranda, Acara, Buat undangan, Pesanan, Template, `/masuk`, dan 12 layar editor. **Belum:** cek di HP sungguhan (Sheet dari bawah, menu bawah, editor) — perlu dilakukan user.

## NEXT

- Redesign v2: R1 disetujui 16 Des (prototipe https://claude.ai/artifact/Erpw8eMZHVW65FAzzSPHqK); R2–R9 selesai (sisa: cek HP sungguhan oleh user). **Urutan diubah (keputusan user 17 Des): merge dulu, baru uji**, supaya order uji memakai UI v2. `redesign-dasbor` sudah di-merge (fast-forward) dan di-push ke `main` 17 Des (d9926f1; typecheck, 444 tes, lint, build lolos). Berikutnya: gerbang uji produksi (`docs/qa/uji-manual.md` §0), menunggu `DATABASE_URL` di `.env.backup` diisi user untuk `npm run backup`. Trik cek laptop saat viewport terkunci 502 px: fetch HTML halaman lalu tampilkan di iframe `srcdoc` 1280 px + `<base>` (X-Frame-Options tidak berlaku), paksa `opacity:1` karena animasi masuk butuh JS. Tampilan HP editor + Tamu belum dicek di perangkat sungguhan (jendela browser otomatis tidak bisa dikecilkan; iframe diblokir header). Cek lokal: `ALLOW_PGLITE_DEV=1 DATABASE_URL= SESSION_SECRET=<min. 32 karakter> npx next dev -p 3200`, admin dibuat dengan `node scripts/tambah-admin.ts` (env sama).
- Cek di browser: unggah foto/musik (toast, tanpa muat ulang), hapus sesi + Urungkan, hapus musik + Urungkan, ganti template, arsip.
- Uji layar Tamu di HP sungguhan (cek otomatis hanya di lebar laptop; jendela browser tidak bisa dikecilkan).
- Berkas musik yang dihapus (tanpa diurungkan) tetap tersisa di storage; perlu sapuan berkala.
