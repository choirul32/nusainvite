# Seri laris (5 tema pasar luas, dikerjakan satu per satu)

Permintaan user 2026-12-24: "5 lagi, yang paling laris temanya". Tidak ada data penjualan per tema, baik di sumber publik maupun di
database kita (baru 1 undangan). Pilihan didasarkan pada gaya yang umum ditawarkan penyedia undangan dan belum ada di katalog.

Keputusan grill (user hanya mau ditanya konsep; rancangan rinci di bawah usulan agen, boleh disesuaikan saat dikerjakan):

- Urutan: **Islami**, Putih elegan, Rustic, Bioskop, Langit bintang. Satu tema per sesi, satu branch per tema.
- Keramaian mengikuti watak tema: Bioskop dan Rustic ramai dengan permainan; Islami dan Langit sedang; Putih elegan tenang.
- Info penting (tanggal, tempat, RSVP, rekening) selalu terbaca tanpa bermain. Hadiah permainan hanya di layar.
- Muatan awal ≤ 1,5 MB, gambar ≤ 200 KB. Teknik bersama: `adat/`, `taman/`, `pulau.ts`; lihat "Catatan teknis" di `seri-taman.md`
  dan `seri-pesta.md`.
- Antrean sesudahnya: Karnaval Bunga, Taman Bawah Laut, Festival Balon Udara (`seri-pesta.md`), lalu Pantai senja, Piringan hitam,
  Koran pernikahan, Obrolan HP, Kastil dongeng, Pesta Art Deco, Empat musim. Konsep rincinya belum digrill.

## 1. `gerbang-cahaya` (Islami, template 29)

Konsep: tamu memutar ukiran geometris sampai polanya pas, pintu masjid terbuka, cahaya masuk lewat kaca patri dan mewarnai undangan.
Gaya: ubin dan ukiran geometris, marmer gading, hijau zamrud, biru lazuardi, emas tipis. Terang, bukan malam (beda dari `pasar-malam`).

| Bagian | Yang terjadi |
| --- | --- |
| Pembuka | Tiga cincin ukiran di pintu diputar jari; tiap cincin mengunci saat pas. Tombol "Bukakan pintunya" selalu ada |
| Sampul | Pintu terbuka, cahaya warna jatuh di lantai, nama kalian di bawah lengkung |
| Kutipan | Lembar berhias tepi emas; teks dari dasbor |
| Mempelai | Dua lengkung berdampingan; tanpa foto = inisial dalam bintang geometris |
| Hitung mundur | Ubin bintang yang terisi |
| Acara | Akad dan resepsi, tiap sesi satu pintu lengkung |
| Kisah, galeri | Kaca patri yang menyala saat digulir; foto di jendela lengkung |
| RSVP | Lentera bernama tamu digantung di serambi |
| Ucapan | Tiap doa satu ubin; dinding doa makin penuh |
| Kado, penutup | Rekening di kotak berukir; cahaya berubah ke senja |

Adab: tanpa sosok di ilustrasi, tanpa foto tetap utuh. Tulisan Arab **tidak pernah** dari gambar AI; hanya teks asli dengan font Arab dari
sumber tepercaya, dicek huruf dan harakatnya. Tidak menambah ayat atau hadis sendiri. Jangan meniru satu masjid tertentu.

## 2. `kain-sutra` (Putih elegan, template 30)

Konsep: tamu menarik selubung sutra yang jatuh berlipat; di baliknya nama kalian dan bunga putih. Kain mengalir menyambung tiap bagian.
Gaya: putih, gading, sampanye, mutiara; huruf serif tipis, ruang lapang, kontras teks tetap ≥ 4,5. Tenang: tanpa tokoh dan permainan.
Kunci: kain harus terasa nyata (lipatan, bayangan, jatuh). Uji dulu satu purwarupa kain di HP sebelum membuat aset lain.
RSVP = nama tamu disulam putih di ujung kain; ucapan = kartu bersegel mutiara; foto muncul saat kain tersingkap.

## 3. `kebun-senja` (Rustic, template 31)

Konsep: tamu membuka pintu lumbung kayu; di dalamnya meja panjang, lampu gantung, dan bunga kering.
Gaya: kayu hangat, goni, eukaliptus, cahaya sore. Beda dari `ladang-matahari`: ini pesta di meja makan, bukan ladang.
Ramai: menata meja, menuang limun, memanggang roti, ayam dan anjing kebun yang bereaksi, lagu akustik. RSVP = kartu nama tamu diletakkan
di meja; ucapan = label goni di pohon; jadwal = papan tulis kayu; galeri = foto dijepit di tali.

## 4. `malam-perdana` (Bioskop, template 32)

Konsep: tamu menerima karcis, lampu ruang padam, hitungan 3-2-1, lalu foto kalian diputar sebagai trailer.
Gaya: beludru merah, lampu kanopi, butiran film. Beda dari `tiket-konser` (panggung) dan layar tancap `pasar-malam`.
Ramai: sobek karcis, popcorn beterbangan, papan klaket, poster film dari foto. Kisah = papan cerita; galeri = pita film; RSVP = memilih kursi
(hiasan saja, bukan nomor duduk); ucapan = ulasan film; penutup = daftar pemeran yang memuat nama tamu. Tanpa meniru merek layanan film.

## 5. `rasi-kita` (Langit bintang, template 33)

Konsep: tamu menarik garis antarbintang sampai membentuk kalian berdua.
Gaya: langit biru tua ke ungu, garis peta langit tipis, perak. Beda dari `taman-wijayakusuma` (taman bulan, kunang-kunang).
Kisah = satu rasi per momen; hitung mundur = fase bulan; galeri = foto di teropong; RSVP = tamu memberi nama satu bintang; ucapan = bintang
jatuh yang bisa ditangkap. Posisi bintang hari H hanya dipakai bila dihitung benar; kalau tidak, jangan diklaim.

## Task

- [x] L1 `gerbang-cahaya` (migrasi 0050, urutan 27, branch `feat/gerbang-cahaya`), sudah di-merge dan tayang
- [x] L2 `kain-sutra` (migrasi 0051, urutan 28, branch `feat/kain-sutra`), sudah di-merge dan tayang
- [x] L3 `kebun-senja` (migrasi 0052, urutan 29, branch `feat/kebun-senja`), sudah di-merge dan tayang
- [x] L4 `malam-perdana` (migrasi 0053, urutan 30, branch `feat/malam-perdana`), sudah di-merge dan tayang
- [x] L5 `rasi-kita` (migrasi 0054, urutan 31, branch `feat/rasi-kita`), sudah di-merge dan tayang

Seri ini selesai. **NEXT**: A1 di `seri-abstrak.md`.

Nomor migrasi berikutnya 0055, urutan 32. Langkah kerja dan daftar periksa tiap tema mengikuti P1 sampai P7 di `seri-pesta.md`.
Kelimanya di-merge dan tayang 2026-12-25 atas izin user.

### Catatan teknis `gerbang-cahaya`

- `pola.ts` menghitung semua ukiran. Pintu, jendela, dan ubin memakai pola yang sama; berkas SVG dan bercak cahaya dibuat `alat/svg-gc.mjs`.
- Untuk tema berikutnya: `laris/gulir.ts` (gerak mengikuti guliran) dan `laris/ayun.ts` (benda gantung yang bisa ditarik).
- `Panggung` menerima `atas` dan `hampar` kosong; `Akar` punya `pintuUtama` supaya pembuka tetap punya landmark `main`.
- Diuji headless di build produksi, 320 sampai 1920 px dan semua varian data: axe bersih, muatan awal 1.020 KB, 4G lambat + CPU 4x
  tampil 2,0 dtk dan siap ditekan 5,6 dtk.
- Sisa: HP Android dan iPhone sungguhan (putar cincin, suara), RSVP dan doa bertoken ke Supabase.

### Catatan teknis `kain-sutra`

- Kain dihitung `jala.ts` (verlet) dan digambar `sutra.ts` (WebGL 1 tanpa pustaka). Tulisan di selubung diproyeksikan dari depan
  (`rekamCetak`), jadi tetap terbaca lurus di atas lipatan. Tanpa WebGL atau gerak dikurangi: gambar `tirai.webp`, foto langsung terlihat.
- Pita di tiap bagian memakai satu jam (`kerja.ts`) dan jarak dari sambungannya sendiri, supaya potongannya bertemu tanpa celah.
- Bentuk bersudut atas permintaan user: pita miring, bingkai foto miring, renda runcing, sulaman wajik dari `alat/sulam-ks.mjs`.
- Putaran dalam `jala.ts` sengaja tanpa larik sementara; versi rapinya 4 sampai 7 kali lebih lambat.
- Build produksi: axe bersih, kontras bersih, muatan awal 904 KB, 4G lambat + CPU 4x tampil 1,6 dtk dan siap ditekan 5,2 dtk.
- Sisa: HP Android dan iPhone sungguhan (tarik kain, panas, suara), RSVP dan doa bertoken ke Supabase.

### Catatan teknis `kebun-senja`

- `perca.ts` menghitung semua blok perca dari satu nomor benih; ornamen lain (pembatas, bingkai, tusuk silang, kapur, langit bersegi)
  berupa SVG kecil dari `alat/svg-kb.mjs`. Dinding semua bagian memakai satu tekstur `kayu.webp` yang dicat lewat `background-blend-mode`.
- Untuk tema berikutnya: `laris/tokoh.tsx` (tokoh dua pose), `laris/sembur.ts`, dan `laris/dasar.css`.
- Pintunya berat: posisi menyusul jari lewat pegas, meluncur setelah dilepas, dan terbuka sendiri setelah 40%.
- Build produksi: axe bersih, kontras bersih, muatan awal 1.272 KB, 4G lambat + CPU 4x tampil 1,7 sampai 2 dtk dan siap ditekan 6,8 dtk.
- Sisa: HP Android dan iPhone sungguhan (geser pintu, seret barang, suara), RSVP dan doa bertoken ke Supabase.

### Catatan teknis `malam-perdana`

- `bidang.ts` menghitung semua komposisi abstrak (berkas, panah, pecahan, undakan, sabetan) dari nomor benih; dipakai trailer, poster, papan
  cerita, dan jadwal. Ornamen lain SVG kecil dari `alat/svg-mp.mjs`. Tanpa foto, trailernya tetap penuh gambar.
- Jadwal trailer ditulis dua kali: detik bunyi di `JADWAL` (`pintu.tsx`) dan detik gambar di `trailer.css`. Ubah keduanya. Pergantian gambar
  paling cepat 0,75 dtk, tanpa kilat putih.
- Tombol yang ditahan lalu berganti: abaikan ketukan 350 ms setelah jari diangkat (`popcorn.tsx`); `key` berbeda saja tidak cukup.
- Build produksi: axe bersih, kontras bersih, muatan awal 865 KB, 4G lambat + CPU 4x tampil 2,3 dtk dan siap ditekan 4,6 dtk.
- Sisa: HP Android dan iPhone sungguhan (sobek karcis, suara), RSVP dan doa bertoken ke Supabase.

### Catatan teknis `rasi-kita`

- Atas arahan "kurangi lingkaran", fase bulan dan teropong di rancangan diganti: hitung mundur dari angka bintang, galeri di prisma kristal.
- `rasi.ts` menyimpan sosok, gambar kisah, dan jaring acak; `huruf.ts` abjad dari garis patah untuk nama tamu dan angka. Tiga garis yang
  bertemu otomatis menjadi bidang prisma (`segitiga`). Rasinya rekaan, tidak mengklaim letak bintang nyata.
- Langit pembuka (`faset.ts`) adalah segitiga dari lukisan yang sama, datanya dibuat `alat/proses_rk.py`; kanvasnya diam bila tidak disentuh.
  Detik pecahnya (1,9 dtk) ditulis di `pintu.tsx` dan `--pecah` di `pintu.css`; ubah keduanya.
- Build produksi: axe bersih, kontras bersih, muatan awal 947 KB, 4G lambat + CPU 4x tampil 1,7 dtk dan siap ditekan 5,2 dtk.
- Sisa: HP Android dan iPhone sungguhan (usap bintang, suara), RSVP dan doa bertoken ke Supabase.
