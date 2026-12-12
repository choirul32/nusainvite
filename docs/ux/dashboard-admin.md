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

## NEXT

- Cek di browser: unggah foto/musik (toast, tanpa muat ulang), hapus sesi + Urungkan, hapus musik + Urungkan, ganti template, arsip.
- Uji layar Tamu di HP sungguhan (cek otomatis hanya di lebar laptop; jendela browser tidak bisa dikecilkan).
- Berkas musik yang dihapus (tanpa diurungkan) tetap tersisa di storage; perlu sapuan berkala.
