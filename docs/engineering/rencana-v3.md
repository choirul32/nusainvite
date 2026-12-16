# Rencana Kerja v3 — Perampingan & Sisa Fitur

Diperbarui: 7 Des 2026 · menggantikan urutan di `docs/arsip/rencana-v2.md`
Keputusan produk tetap mengacu `docs/product/keputusan-v2.md`.
Dokumen ini hanya mengatur **urutan kerja dan aturan teknis** setelah sesi grilling
tentang token, pemeliharaan, dan arsitektur.

## Kondisi awal (terukur, 7 Des)

| Ukuran | Nilai |
| --- | --- |
| Total baris (app+lib+scripts+tests+sql) | 19.842 baris / 986 KB |
| Berkas terbesar | `TemaBiru.tsx` 1.199 · `lib/bot.ts` 974 · `app/app/page.tsx` 886 |
| Tes | 381 tes di 51 berkas; **31 berkas** mengulang loop migrasi PGlite |
| Route API | 39 handler: 26 di `app/api`, 13 kolokasi |
| Dependensi runtime | 7 |
| Kode mati terverifikasi | 126 baris di `app/u/[token]/page.tsx` |

## Keputusan teknis (hasil grilling)

1. Single-tenant; tidak menyiapkan `tenants`/`plans`/`subscriptions`.
2. `/app` **dihapus total**, bukan read-only.
3. Login kode bot dihapus (`login_codes`, `lib/kode-masuk.ts`, `/api/auth/kode`).
4. Route API baru: `app/api` untuk lintas klien, kolokasi hanya untuk aset halaman.
5. Template tetap independen; duplikasi markup diterima.
6. Kode mati dan duplikasi terverifikasi dihapus.
7. Verba fungsi diseragamkan: `simpanX` / `hapusX` / `ambilX` / `bacaX`.
8. Dokumen basi diarsipkan ke `docs/arsip/`.
9. Tes memakai satu `tests/bantu.ts` → `siapkanDb()`.
10. 3.4 (petugas) dikerjakan **sebelum** `/app` dihapus.
11. Pratinjau draft pindah ke `/dasbor/undangan/[id]`.
12. Pengingat tamu + kelola petugas pindah ke dashboard.
13. `motion` dipertahankan, hanya di template `biru`.
14. Notifikasi admin: kolom `tg_id` di `admin_users`.
15. Token pratinjau: kedaluwarsa 14 hari, rotasi saat kirim ulang, rate limit.

## Status pelaksanaan

Diperbarui 7 Des 2026 (setelah `64c39e0`).

- [x] 0.1 `tests/bantu.ts` — semua berkas tes memakai `siapkanDb()`; sisa 4 berkas
      (`isi`, `musik` ×2, `waktu`) dimigrasi di commit ini.
- [x] 0.2 `TemaBiru.tsx` → `app/u/_template/tema-biru.tsx`; salinan lama dihapus.
- [x] 0.3 `/u/[token]` **selesai**: semua proyek punya slug (2 proyek produksi
      diisi lewat `npm run slug:isi`, termasuk `choirul-wulan`). Rute `/u/[token]`
      halaman/foto/musik/QR dihapus; sisanya pengalih **308** ke
      `/{slug}/to/{token}` supaya tautan lama yang sudah beredar tidak mati.
      Slug kini lahir otomatis di tiga jalur: `buatUndangan` (dashboard),
      `pastikanProyek()` (pesanan lunas lewat bot), dan `pastikanSlug()` saat terbit.
      Logika slug terpusat di `lib/slug.ts`.
- [x] 0.4 `nilaiWaktuWib` kini re-export `isoKeInputWib` dari `lib/waktu.ts`.
- [x] 0.5 Dokumen basi dipindah ke `docs/arsip/` + banner.

**Langkah 1 — selesai (`df27984`).** Admin membuat link per petugas di tab
*Petugas*; halaman `/s/<token>` (pilih sesi, pindai QR, cari nama) mencatat
`checkins.petugas_link_id`; link dicabut = baris dihapus. Migrasi `0015`.

**Langkah 2 — selesai.** `/app`, 15 route `/api` Mini App, `/api/auth/kode`,
`/api/auth/telegram`, `login_codes` (migrasi `0016`), `lib/kode-masuk.ts`,
`lib/pengelola.ts`,
`app/c/[token]`, `lib/beranda.ts`, dan `lib/langkah-acara.ts` dihapus.
Pengingat tamu pindah ke tab Tamu dashboard; CSV tamu pindah ke
`/dasbor/undangan/[id]/tamu` (GET); pratinjau draft memakai
`/p/<token>/foto/...` dan `/p/<token>/musik`. Bot `/masuk` kini memberi tautan
dashboard untuk admin dan menjelaskan link akses untuk petugas. 4 berkas tes
Mini App (`dashboard`, `dashboard-tahap1`, `kode-masuk`, `e2e-alur`) dihapus;
`bot.test.ts` disesuaikan.

**Langkah 3 — sebagian (`99ab59f`).** `lib/bot.ts` (995) dipecah jadi
`bot.ts` 288 + `bot/inti.ts` 295 + `bot/perintah-satu.ts` 285 +
`bot/perintah-dua.ts` 232, logika dipindah apa adanya. **Belum:**
`app/u/_template/tema-biru.tsx` (1.199) — satu komponen dengan ±25 state yang
dipakai lintas layar, jadi butuh desain ulang pembagian props/konteks, bukan
pemindahan mekanis. Tidak tercakup tes render; harus dicek di browser 390/320 px.

**Langkah 4 — selesai (`2c24140`).** `admin_users.tg_id` (migrasi `0018`) +
`lib/admin.tgAdmin()`; bot mengirim notifikasi ke admin env dan admin dashboard.
`lib/arsip.ts` + cron bulanan `/api/cron/arsip` mengarsipkan acara bersesi
>12 bulan tanpa pesanan aktif. Halaman publik `/template` (paket + contoh + CTA
bot) dan deep link `/start pesan-<kode>`.

**Langkah 5 — selesai (`3851443`).** Token pratinjau berumur 14 hari
(`pratinjau_token_dibuat`, migrasi `0017`), diputar saat kirim ulang (tautan lama
mati), `/api/pratinjau` dibatasi 10/menit per IP+token.

**Buntut Langkah 1 (`a2e622b`).** `/s/<token>` untuk link salah/dicabut menjawab
404, bukan halaman 200.

## Urutan kerja

### Langkah 0 — Bersih-bersih (tanpa fitur baru)

Selesai bila: `npm test`, `typecheck`, `lint`, `build` hijau, dan tidak ada route
yang menunjuk halaman/berkas yang sudah dihapus.

1. `tests/bantu.ts` + migrasi 31 berkas tes ke `siapkanDb()`.
2. Pindahkan `app/u/[token]/TemaBiru.tsx` ke `app/u/_template/tema-biru.tsx`
   (nama berkas mengikuti kode template). Perbarui import di `biru.tsx` dan
   `app/app/pratinjau/page.tsx`.
3. Hapus `app/u/[token]/` (page + foto/musik/qr). **Sekaligus** ubah tautan tamu
   di `TabTamu` dan redirect `/api/rsvp` ke `/{slug}/to/{token}` — kalau tidak,
   tautan tamu dan redirect RSVP menunjuk 404.
4. Hapus duplikasi murni: `waktu()` ganda → `format.ts`; `nilaiWaktuWib` vs
   `isoKeInputWib` → satu implementasi di `lib/waktu.ts`.
5. Arsipkan dokumen basi ke `docs/arsip/` + banner.

### Langkah 1 — Fase 3.4: petugas lewat link akses

Selesai bila: petugas membuka link, memilih sesi, memindai QR, dan check-in
tercatat — tanpa `/app` dan tanpa akun.

### Langkah 2 — Hapus `/app`

Selesai bila: `/app`, `/api/{acara,sesi,isi,tema,musik,foto,tamu,anggota,persetujuan,pengingat}`,
`login_codes`, `lib/kode-masuk.ts`, dan `/api/auth/kode` hilang; pratinjau draft
dan pengingat tamu sudah pindah; tes yang menguji `/app` ikut dihapus/diubah.

### Langkah 3 — Pecah dua berkas raksasa

`TemaBiru` → 8 komponen per layar. `bot.ts` → router tipis + `lib/bot/*` per perintah.
Selesai bila tidak ada berkas > 400 baris kecuali CSS.

**Status: sebagian.** `lib/bot.ts` sudah dipecah (`bot.ts` 288, `bot/inti.ts` 295,
`bot/perintah-satu.ts` 285, `bot/perintah-dua.ts` 232) dan 65 tes bot lulus.
`app/u/_template/tema-biru.tsx` (1.199) **belum** — komponen ini satu fungsi dengan
±25 state yang dipakai lintas layar; memecahnya butuh mendesain ulang pembagian
props/konteks, bukan pemindahan mekanis, dan tidak tercakup tes render. Dikerjakan
terpisah sambil dicek di browser pada 390/320 px.

### Langkah 4 — Fase 3.3, 3.5, 3.6

3.3 notifikasi admin (kolom `tg_id`), 3.5 arsip 12 bulan + cron, 3.6 katalog publik
+ demo.

### Langkah 5 — Celah keamanan 3.1

Token pratinjau kedaluwarsa 14 hari, rotasi saat kirim ulang, rate limit
`/api/pratinjau`.

## Aturan yang berlaku sepanjang pekerjaan

- Satu langkah = satu commit yang bisa di-`revert` sendiri.
- Setiap penghapusan route/berkas harus disertai pencarian pemakai:
  `grep "/u/"`, `grep "/app"`, `grep "TemaBiru"` sebelum menutup langkah.
- Tes yang dihapus karena fiturnya dihapus **harus disebutkan jumlahnya** dalam
  laporan; jangan menyembunyikan penurunan cakupan.
- Tidak menambah dependensi baru selama perampingan.
