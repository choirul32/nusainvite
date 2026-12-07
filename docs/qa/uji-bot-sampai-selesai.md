# Uji bot Nusainvite sampai selesai (alur calon klien → lunas → acara)

Dokumen ini untuk diuji manual di Telegram, urut dari atas. Setiap tahap punya
kriteria lulus yang jelas; kalau gagal, catat di kolom catatan beserta jam.
Perkiraan waktu: 45–60 menit untuk satu putaran penuh.

Tanggal uji: ____  ·  Penguji: ____  ·  Bot: @NusaInviteBot

---

## 0. Persiapan (sekali saja, ±10 menit)

Data uji harus bersih dulu, kalau tidak alur `/pesan` akan ditolak.

- [ ] **0.1** Kirim `/modeadmin` (kalau sedang jadi klien).
- [ ] **0.2** Kirim `/resetuji`. Lulus bila balasan menyebut jumlah acara/pesanan
      yang dihapus dan status mode klien. Ulangi sampai "0 acara, 0 pesanan".
- [ ] **0.3** Kirim `/setbayar BCA 1234567890 a.n. Nusainvite`. Lulus bila balasan
      menampilkan teks rekening dan `QRIS: belum ada`.
- [ ] **0.4** (opsional, untuk uji tombol Lihat contoh) Siapkan satu acara demo,
      lalu `/setpaket boarding-pass demo https://…/u/<token-demo>`.
      Lulus bila balasan: `Paket boarding-pass: demo disimpan ✅`.
- [ ] **0.5** Kirim `/setpaket boarding-pass` (tanpa argumen). Lulus bila muncul
      ringkasan `demo ✅/— · poin ✅ · foto ✅/—`.

> Catatan: kalau 0.4 dilewati, `/contoh` akan berbunyi "Contoh undangan sedang
> disiapkan" — itu perilaku benar, bukan bug.

---

## 1. Calon klien baru (tamu) — kesan pertama

Gunakan akun Telegram yang **belum** terdaftar (nomor lain / akun kedua).

- [ ] **1.1** Kirim `/start`.
      Lulus: sapaan 1–2 baris + 3 tombol: 👀 Lihat contoh · 💰 Paket & harga ·
      💬 Tanya admin. **Tidak** ada tombol Rekap/Link tamu/Pratinjau.
- [ ] **1.2** Ketuk **💰 Paket & harga**.
      Lulus: balon menu **hilang**, muncul kartu "Boarding Pass · Rp49.000",
      3–5 poin isi, tombol ✅ Pilih ini (+ 👀 Lihat contoh kalau 0.4 diisi).
- [ ] **1.3** Ketuk **✅ Pilih ini**.
      Lulus: "Ringkasan pesanan" berisi paket, harga, 4 langkah, lalu tombol
      ✅ Ya, pesan / « Kembali.
- [ ] **1.4** Ketuk **« Kembali**. Lulus: kembali ke kartu paket, tidak menumpuk
      jadi dua pesan baru yang identik.
- [ ] **1.5** Kirim teks bebas: `halo, acara saya bulan depan`.
      Lulus: balasan "Pesanmu sudah diteruskan ke admin ✅" + 3 tombol jualan.
      Di sisi admin: pesan itu muncul (diteruskan) dan bisa di-reply.
- [ ] **1.6** Kirim `/status` sebelum pesan apa pun.
      Lulus: "Belum ada pesanan. Lihat paketnya dulu yuk 👇" + tombol paket.
- [ ] **1.7** Kirim `/bantuan`. Lulus: daftar perintah tamu (contoh, template,
      tanya, bayar, status) + menu.
- [ ] **1.8** Kirim `/rekap` (perintah klien) sebagai tamu.
      Lulus: "Perintah ini untuk klien yang pesanannya sudah lunas…", bukan error.

---

## 2. Pesan & bayar

- [ ] **2.1** Dari kartu paket, ketuk **✅ Ya, pesan**.
      Lulus: "Pesanan dibuat ✅", nomor `NI-XXXXX`, total Rp49.000, info rekening
      BCA yang disalin sekali ketuk, dan tombol 📷 Saya sudah transfer ·
      💬 Tanya admin · 🔄 Ganti paket · ✖️ Batalkan pesanan.
- [ ] **2.2** Ketuk **💳 Bayar** (atau `/bayar`).
      Lulus: instruksi bayar yang sama muncul lagi, pesanan tidak terduplikasi.
- [ ] **2.3** Ketuk **📷 Saya sudah transfer**, lalu kirim **foto** apa saja.
      Lulus: "Bukti diterima ✅ … dicek maks. 1×24 jam".
      Di sisi admin: kartu pesanan berisi foto + tombol ✅ Lunas / ❌ Tolak.
- [ ] **2.4** Uji batal: buat pesanan lagi (ganti paket) → ketuk
      **✖️ Batalkan pesanan** → "✖️ Ya, batalkan".
      Lulus: "Pesanan NI-XXXXX dibatalkan", lalu admin juga dapat kabar.
      Dan `/status` menampilkan status batal, bukan error.

---

## 3. Admin memverifikasi (akun kamu sebagai admin)

- [ ] **3.1** Di kartu pesanan, ketuk **❌ Tolak** → pilih
      "foto bukti tidak terbaca".
      Lulus: kartu berubah jadi "Bukti ditolak", klien menerima
      "Maaf, bukti … belum bisa diterima" + tombol 📷 Kirim ulang bukti ·
      💳 Cara bayar · 💬 Tanya admin.
- [ ] **3.2** Klien kirim ulang bukti (foto). Lulus: "Bukti diterima ✅",
      admin dapat kartu baru.
- [ ] **3.3** Admin ketuk **✅ Lunas** → muncul konfirmasi
      "✅ Ya, tandai lunas NI-XXXXX" / « Batal. Ketuk **« Batal** dulu:
      Lulus: tombol kembali ke Lunas/Tolak, status pesanan **belum** berubah.
- [ ] **3.4** Ketuk **✅ Lunas** → **✅ Ya, tandai lunas**.
      Lulus: kartu admin jadi "Ditandai lunas", dan klien menerima
      "Pembayaran NI-XXXXX diterima ✅" + daftar data yang perlu dikirim
      + menu klien (📊 Rekap, 🔗 Link tamu, 👁 Pratinjau, …).

---

## 4. Klien pasca lunas (8 tombol menu)

- [ ] **4.1** Kirim `/start` sebagai klien.
      Lulus: sambutan jualan 3 tombol (contoh/paket/tanya) **lalu** menu klien.
- [ ] **4.2** Ketuk **📊 Rekap**. Lulus: "Rekap acara" dengan angka
      Diundang/Hadir/Tidak/Belum (boleh 0 semua) — bukan error.
- [ ] **4.3** Ketuk **🔗 Link tamu** sebelum undangan terbit.
      Lulus: "Daftar link tersedia setelah undangan diterbitkan."
- [ ] **4.4** Ketuk **👁 Pratinjau**. Lulus: "⏳ Admin sedang menyiapkan
      pratinjau undanganmu…" (selama belum ada pratinjau).
- [ ] **4.5** Ketuk **💬 Hubungi admin**. Lulus: muncul kolom balas
      "Tulis pesanmu untuk admin di bawah ini" (force reply), lalu kirim pesan —
      pesan masuk ke admin dan bisa di-reply.
- [ ] **4.6** Ketuk **🔔 Pengingat**. Lulus: "Semua tamu sudah menjawab. 🎉"
      (kalau belum ada tamu) atau daftar tamu yang belum jawab.
- [ ] **4.7** Ketuk **🔕 Notifikasi** → matikan **📊 Rekap harian**.
      Lulus: tombol berubah jadi "OFF" **di balon yang sama** (tidak menumpuk),
      dan `/notif` menampilkan OFF.
- [ ] **4.8** Ketuk **📦 Status**. Lulus: kartu status "lunas ✅" +
      "Kirim data acaramu di chat ini…".
- [ ] **4.9** Ketuk **❓ Bantuan**. Lulus: daftar perintah klien.

---

## 5. Menu ringkas & balon yang hilang (perbaikan terbaru)

- [ ] **5.1** Sebagai klien yang acaranya **sudah selesai** (atau akun yang belum
      punya acara): ketuk « Menu / kirim `/menu`.
      Lulus: hanya 3 tombol jualan + 📦 Status pesanan + ❓ Bantuan
      (+ 🖼 Pesan acara baru kalau acaranya sudah lewat).
      **Tidak** ada Rekap/Link tamu/Pratinjau/Pengingat/Notifikasi.
- [ ] **5.2** Ketuk salah satu tombol menu.
      Lulus: balon menu (pesan berisi tombol itu) **terhapus** dari chat,
      hasil perintah muncul sebagai pesan baru.
- [ ] **5.3** Ketuk tombol di **kartu berfoto** (mis. kartu paket bergambar).
      Lulus: foto tetap ada, hanya tombolnya yang hilang (tidak boleh ikut terhapus).
- [ ] **5.4** Ketuk tombol menu bekas yang sudah lama (>48 jam) di chat lama.
      Lulus: bot menjawab "⚠️ …" atau mengirim ulang hasilnya; tidak diam saja
      dan tidak error (Telegram menolak hapus pesan >48 jam — itu wajar).

---

## 6. Mode uji (khusus admin)

- [ ] **6.1** `/modeklien`. Lulus: "🧪 Mode klien aktif…" + menu sebagai klien;
      daftar perintah "/" berubah (ada 🧪 Kembali ke admin).
- [ ] **6.2** `/resetuji` saat mode klien. Lulus: menyebut jumlah data terhapus
      **dan** "Mode klien tetap aktif" (tidak kembali jadi admin diam-diam).
- [ ] **6.3** Setelah 6.2, langsung `/template` → `/pesan`.
      Lulus: pesanan berhasil dibuat (tidak ada penolakan "sudah punya acara").
- [ ] **6.4** `/modeadmin`. Lulus: kembali admin, menu 4 tombol + 🧪 Mode klien.

---

## 7. Sisi tamu undangan (web, bukan bot)

Pakai acara hasil 3.4 (sebelumnya isi dulu data acara di chat).

- [ ] **7.1** Buka link undangan di HP. Lulus: halaman tampil <5 detik di 4G,
      tidak ada elemen menutupi tombol.
- [ ] **7.2** Konfirmasi hadir 2 orang. Lulus: QR muncul, kuota dihormati.
- [ ] **7.3** Scan QR di halaman check-in (Mini App). Lulus: scan pertama
      "berhasil check-in" <3 detik; scan kedua "sudah check-in" + jam pertama.
- [ ] **7.4** Undangan yang belum lunas tidak bisa dibuka tamu.
      Lulus: 404/halaman "belum tersedia", bukan data bocor.

---

## 8. Kasus gagal yang wajib dicoba

- [ ] **8.1** Kirim `/lunas NI-SALAH` sebagai admin. Lulus: "pesanan tidak
      ditemukan", tidak ada perubahan data.
- [ ] **8.2** Dua pesanan aktif sekaligus (pesan paket A, lalu paket B tanpa
      bayar). Lulus: ditolak dengan alasan jelas atau paket lama diganti —
      tidak ada dua order menggantung.
- [ ] **8.3** Kirim foto bukti 2× berturut-turut. Lulus: tidak membuat dua
      pesanan/dua acara.
- [ ] **8.4** Ketuk tombol dua kali cepat (double tap). Lulus: tidak ada
      balasan ganda; hasil sama seperti sekali ketuk.
- [ ] **8.5** Matikan internet HP saat mengetuk tombol. Lulus: setelah kembali
      online, bot tetap membalas (tidak menggantung dengan tombol berputar).

---

## 9. Yang belum tercakup (catat sebagai utang uji)

- Batas bayar 24 jam + pengingat jam ke-6 → butuh cron eksternal (Tahap B).
- Pertanyaan bertahap pasca lunas ("2/5") → Tahap C, belum dibangun.
- UAT pemilik acara sungguhan dengan ≥10 tamu (docs/qa/uji-manual.md §4).
- Uji beban 200 tamu (docs/qa/uji-manual.md §2).

---

## Format laporan kalau ada yang gagal

```
Tahap: 2.3
Yang dikerjakan: ketuk "Saya sudah transfer" lalu kirim foto
Hasil: balasan tidak muncul dalam 1 menit
Jam: 09.14 WIB
Perangkat: Android 13, Telegram 11.x
Temuan tambahan: teks tombol terpotong "Saya sudah tran…"
```
