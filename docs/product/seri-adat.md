# Seri adat berbunga (5 template)

Permintaan user 2026-12-24: 5 template baru bernuansa adat, banyak gerak dan bunga. Semua keputusan desain di Claude,
dengan melihat kompetitor yang laris. Branch `feat/seri-adat`, satu commit per template. Belum di-merge dan belum di-deploy.

## Dasar pilihan

- Adat dipilih dari katalog kompetitor (`kompetitor.md`): Minang, Bali, Sunda, Betawi ada di 5 dari 5 katalog, Bugis 4 dari 5.
  Batak juga 5 dari 5, tetapi paling sulit dibuat berbunga; jadi calon berikutnya.
- Yang laku di pasar: bangunan adat, lapisan bunga yang tumbuh dan berayun, burung, potret berbingkai. Yang tidak mereka punya:
  pembuka khas (semuanya tombol "Buka Undangan") dan halaman ringan (mereka 4-46 MB).

| Kode | Adat | Gaya gambar | Gestur pembuka | RSVP | Ucapan |
| --- | --- | --- | --- | --- | --- |
| `payung-geulis` | Sunda | lukisan kuas di payung kertas | putar payung sampai mekar | nama tamu melingkar di payung pilihannya | payung kecil di langit |
| `taman-jepun` | Bali | lukisan flora Pengosekan | tahan kuncup sampai mekar, gerbang membuka | jepun jatuh ke air, nama di daun lontar | bunga disusun melingkar di bokor air |
| `suntiang` | Minang | sulam suji cair di beludru hitam, emas | usap melengkung, bunga emas tersusun | satu bunga emas berinisial tamu | daun sirih di carano |
| `palang-pintu` | Betawi | litografi label petasan | balas pantun jawara, petasan, pintu terbuka | roti buaya berpita nama tamu | kembang kelapa |
| `layar-pinisi` | Bugis | sutra tembus pandang, ombak bugenvil | tarik tali, tujuh layar naik | panji bernama tamu naik ke tiang | umbul-umbul |

## Aturan bersama

- Kode bersama di `app/(publik)/u/_template/adat/` (pembuka, suara, RSVP, ucapan, kado, galeri, hitung mundur, kelopak). Template hanya
  berisi tampilan dan gerak khasnya. Data tetap lewat `popup-jawa/susun.ts`.
- Setiap gestur pembuka punya tombol biasa sebagai cadangan, tombol Lewati, dan versi singkat untuk kunjungan berikutnya.
- Gerak hanya `transform` dan `opacity` (atau kanvas), berhenti saat bagiannya tidak terlihat, mati bila `prefers-reduced-motion`.
- CSS dan bagian klien tiap template ada di `<kode>/klien.ts` dan hanya boleh dipakai lewat `<kode>/pulau.ts` (`next/dynamic` dari dalam
  modul klien). Diimpor langsung, keduanya ikut terunduh di undangan semua template; `import()` atau `dynamic()` di `daftar.ts` tidak
  memisahkannya (sudah dicoba di Turbopack). Dijaga `tests/seri-adat.test.ts`.
- Muatan awal ≤ 1,5 MB, total ≤ 3 MB, gambar ≤ 200 KB per berkas.
- Tanpa foto pun harus bagus: tampil inisial atau ilustrasi khas template.
- Pasangan demo tetap Rani dan Dimas (orang fiktif buatan AI, wajah sama dengan demo Lampung) dalam busana tiap adat.

## Fakta adat yang sudah dicek (2026-12-24, sumber di riwayat riset)

- Sunda: "Wilujeng sumping" dan "Hatur nuhun" benar. Yang menabur saat sawer disebut penyawer. Jangan tulis tahun jaya payung geulis.
- Bali: "Matur suksma" benar; "rahajeng rauh" tidak dipakai. Canang sari, padmasana, dan kain poleng tidak dijadikan hiasan atau mainan.
  Jalak Bali: putih, kulit biru di sekitar mata, ujung sayap dan ekor hitam.
- Minang: suntiang bertingkat ganjil (bungo sarunai, bungo gadang, kambang goyang, kote-kote). Suji cair dari Koto Gadang.
  Arti dan urutan warna marawa berbeda antar luhak: jangan dijelaskan.
- Betawi: palang pintu = pantun dan silat sebelum rombongan masuk. Roti buaya = kesetiaan; jangan tulis "cepat dapat jodoh".
  Ondel-ondel digambar hormat, bukan lelucon.
- Bugis: walasuji = anyaman belah ketupat di gerbang pernikahan. Pinisi diakui UNESCO 2017. Makna tujuh layar tidak bersumber: jangan ditulis.
  "Kurru sumange'" = terima kasih (Bugis). Jangan dicampur dengan bahasa Makassar.

## Task

- [x] T0 riset kompetitor, cek fakta adat, arah gaya, 8 gambar acuan
- [x] T1 aset gambar 5 template (61 gambar Astrocade; kandidat di `marketing/sumber-template/<kode>/kandidat/`, tidak di-commit)
- [x] T2 kode bersama `adat/`
- [x] T3 `payung-geulis` (migrasi 0039, demo `/demo/payung-geulis`)
- [x] T4 `taman-jepun` (migrasi 0040, demo `/demo/taman-jepun`)
- [x] T5 `suntiang` (migrasi 0041, demo `/demo/suntiang`)
- [x] T6 `palang-pintu` (migrasi 0042, demo `/demo/palang-pintu`)
- [x] T7 `layar-pinisi` (migrasi 0043, demo `/demo/layar-pinisi`)
- [x] T8 pemeriksaan akhir (tes, build, ukuran, aksesibilitas, jaringan lambat)

Satu template selesai bila: demo `/demo/<kode>` jalan, migrasi + kartu katalog + preview ada, tes lulus, dan sudah dilihat di 320, 390,
844x390, dan 1280 px dengan nama panjang, tanpa foto, undangan umum, dan reduced-motion.

## Catatan per template

### `payung-geulis`

- `mekar.ts` = shader payung terlipat ke mekar, dipakai di pembuka dan RSVP; pada p = 1 hasilnya sama dengan gambar biasa, jadi bisa ditukar.
- Payung yang sama menahan sawer (pantulan di kubah), menghitung mundur, menggelinding di jalan kisah, dan menjadi roda galeri.
- Konteks WebGL jangan dilepas paksa saat bersih-bersih: kanvas yang dipakai lagi tampil putih.
- Total gambar 1 MB. Diuji headless 320, 390, 844x390, 1280 px.
- Sisa: HP Android dan iPhone sungguhan (putaran jari, suara), RSVP dan doa bertoken ke Supabase.

### `taman-jepun`

- Pembuka dan penutup satu cerita: menara utuh terbelah menjadi candi bentar, lalu kedua belahan bertemu lagi di akhir. Gambarnya satu
  belahan yang dicerminkan, sisi sambungannya harus rata.
- Kemekaran jepun diatur satu variabel `--p` (didaftarkan dengan `@property` supaya bisa bertransisi); dipakai di pembuka, kisah, dan penutup.
- Di layar sentuh, suara baru diizinkan saat jari diangkat; `laguBuka()` dicoba lagi di `pointerup`.
- Total gambar 1 MB. Diuji headless 320, 390, 844x390, 1280 px dengan semua varian.
- Sisa: HP Android dan iPhone sungguhan (tahan jari, suara), RSVP dan doa bertoken ke Supabase.

### `suntiang`

- `mesin.ts` menggambar ±120 bunga emas di satu kanvas dengan pegas teredam (kambang goyang terus bergetar); `susunan.ts` = letak tujuh
  tingkat (murni, diuji). Mesin yang sama dipakai di RSVP: tamu yang hadir menjadi bunga di puncak.
- Kisah = adegan `position: sticky`; bukit, jalan, dan roda bendi mengikuti jarak gulir. Teks panjang atau layar pendek otomatis jadi daftar biasa.
- Pengolah CSS Next menggabungkan `translate` dan `transform` dalam satu aturan; `transform: none` lalu ikut membatalkan `translate`.
  Jangan taruh keduanya di aturan yang sama bila salah satunya diubah di tempat lain.
- Istilah anak daro, marapulai, carano, bendi, dan "tarimo kasih" sudah dicek (2026-12-24). Arti warna marawa tidak dijelaskan.
- Total gambar 1,2 MB. Diuji headless 320, 390, 844x390, 1280 px dengan semua varian.
- Sisa: HP Android dan iPhone sungguhan (usapan, suara), RSVP dan doa bertoken ke Supabase.

### `palang-pintu`

- Pantunnya gubahan sendiri (`aset.ts`, sajaknya diuji). Balasan mana pun diterima, supaya tidak ada tamu yang tertahan di pintu.
- Fasad disusun mengelilingi ambang, jadi lubang pintunya tembus ke panggung; petasan (CSS) dan serpihannya (kanvas) memakai jarak 95 ms
  yang sama di `gerak.css` dan `pintu.tsx`.
- Petasan renceng di pesta perkawinan Betawi sudah dicek (Dinas Kebudayaan DKI, Liputan6, 2026-12-24).
- Total gambar 1,2 MB. Diuji headless 320, 390, 844x390, 1280 px dengan semua varian.
- Sisa: HP Android dan iPhone sungguhan (suara petasan, kelancaran), RSVP dan doa bertoken ke Supabase.

### `layar-pinisi`

- Satu variabel `--naik` (0 sampai 7) menaikkan ketujuh layar; `pintu.tsx` menulisnya selama tali ditarik (7% tinggi layar = satu layar)
  dan melanjutkannya sendiri setelah tali dilepas.
- `kibar.ts` = mesin kain berkibar di kanvas, dipakai galeri dan panji RSVP. Irisannya dimiringkan sampai bertemu dan batasnya dibulatkan
  ke piksel; tanpa itu muncul garis tegak di sambungan.
- Ombak = empat gambar asli dan cermin berselang-seling yang bergeser separuh panjangnya. Di bawah tiap lapis ada warna dasar supaya langit
  tidak mengintip saat ombak mengalun.
- Nama yang dipecah per huruf wajib diberi spasi asli di antara kata. "Muhammad Alexandrian" sempat menyatu di sini dan di Taman Jepun.
- Lebar kapal dan matahari ikut tinggi layar dan panjang nama (`.pn-dua-baris`), supaya tiang tidak menyentuh tanggal.
- Total gambar 0,7 MB. Diuji headless 320 sampai 1920 px dengan semua varian.
- Sisa: HP Android dan iPhone sungguhan (tarikan tali, suara), RSVP dan doa bertoken ke Supabase.

### Hasil pemeriksaan akhir (2026-12-24, build produksi, Chrome headless)

| Kode | Muatan awal | 4G lambat + CPU 4x: tampil / siap ditekan | Bingkai saat digulir, CPU 4x (tengah) |
| --- | --- | --- | --- |
| `payung-geulis` | 1,45 MB | 1,9 / 7,6 dtk | 12 ms |
| `taman-jepun` | 1,34 MB | 1,7 / 7,3 dtk | 12 ms |
| `suntiang` | 1,47 MB | 1,9 / 7,4 dtk | 18 ms (paling berat) |
| `palang-pintu` | 1,37 MB | 2,1 / 7,5 dtk | 6 ms |
| `layar-pinisi` | 1,14 MB | 1,9 / 6,0 dtk | 6 ms |

- Pembanding `lampung-pepadun`: 1,22 MB, 1,8 / 6,5 dtk. axe-core 0 pelanggaran; kontras diukur dari piksel latar (`alat/kontras.mjs`).
- Peluang berikutnya: 16 template lama masih saling memuat (90 KB CSS + 360 KB JS gzip di tiap undangan). Pola `pulau.ts` bisa dipakai di sana.

### Alat uji

- Alat potret, olah aset, prompt, dan rute uji ada di `marketing/sumber-template/seri-adat/kandidat/` (lokal, tidak di-commit).
  `uji-page.tsx` disalin sementara ke `app/(publik)/uji/[kode]/page.tsx`; jangan di-commit.
- Garis putih ala stiker pada bunga lepas dihapus dengan `lepas_stiker` di `alat/olah.py`.
