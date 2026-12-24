# Seri abstrak (5 tema, dikerjakan setelah `seri-laris.md`)

Permintaan user 2026-12-24, setelah melihat laporan `gerbang-cahaya`: "tambahkan 5 lagi dong kurangi bentuk bentuk melingkar aku butuh
abstrack dan ornament yang banyak". Keputusan desain diserahkan ke agen; pilihan tema di bawah adalah usulan agen, bukan pilihan user.

## Aturan seri

- **Hampir tanpa lingkaran**: tidak ada bingkai foto bulat/oval, medali, cincin, roda, mandala, atau lengkung setengah lingkaran sebagai
  bentuk utama. Pakai pecahan bersudut, bidang miring, undakan, zigzag, ketupat, sulur panjang, dan garis patah. Butir kecil boleh.
- **Abstrak dan padat ornamen**: tiap bagian punya susunan ornamen sendiri, bukan satu pola yang diulang. Ornamen memenuhi tepi dan latar;
  bidang teks tetap polos supaya terbaca (kontras ≥ 4,5).
- Ornamen geometris dihitung (SVG/kanvas), tekstur dan benda dari gambar AI.
- Aturan `seri-laris.md` tetap berlaku: info penting terbaca tanpa bermain, muatan awal ≤ 1,5 MB, gambar ≤ 200 KB, satu branch per tema,
  merge dan deploy menunggu izin user. Arahan "kurangi lingkaran" juga berlaku untuk tema L2 sampai L5 yang belum selesai.

## 1. `tinta-pualam` (Tinta Pualam, template 34)

Konsep: tinta dituang ke air dan ditarik jari sampai menjadi urat pualam; nama kalian muncul dari alirannya.
Gaya: urat marmer, sisir tinta bergerigi, biru nila, merah bata, hijau lumut, serpih emas. Satu-satunya tema yang mengalir, bukan bersudut.
Kisah = tiap momen satu lembar kertas marmer yang diangkat dari air; galeri = foto di sobekan kertas bertepi emas; RSVP = nama tamu ditulis
tinta lalu tersisir; ucapan = tiap doa menambah satu urat warna pada lembar bersama.

## 2. `retak-emas` (Retak Emas, template 35)

Konsep: pecahan porselen berserakan; tamu mendekatkannya dan emas cair menyambung retaknya sampai utuh dan bergambar kalian.
Gaya: pecahan tajam, porselen biru kobalt dan putih penuh ornamen lukis tangan, urat emas menyala. Makna: dua yang berbeda disatukan.
Tiap foto berbingkai pecahan; hitung mundur di empat keping; kisah = retak emas yang merambat turun; RSVP = nama tamu mengisi satu retak;
ucapan = keping-keping yang menyusun satu bidang besar.

## 3. `taman-kubis` (nama tampilan: Taman Seribu Sudut, template 36)

Nama tampilannya diganti karena "kubis" juga berarti sayur kol dan mudah disalahpahami tamu. Kodenya tetap.

Konsep: bidang warna acak digeser tamu sampai menyusun taman dan potret dua orang bergaya kubis.
Gaya: bunga, daun, burung, dan jendela dipecah menjadi bidang bersudut; terakota, biru tua, kuning mustar, merah muda, hitam; goresan kuas
kering. Tidak meniru karya atau tanda tangan pelukis tertentu. Paling berwarna di seri ini.
Tiap bagian menyusun ulang bidang yang sama menjadi benda lain (meja, jendela, buket, burung).

## 4. `menara-emas` (Menara Emas, template 37)

Konsep: Art Deco. Tamu menaikkan lift; menara berundak menyala lantai demi lantai sampai ke puncak tempat kalian berdiri.
Gaya: hitam, zamrud tua, emas kuningan; undakan, chevron, garis pancar lurus, bulu merak bersudut, inlay kayu dan kaca buram.
Tiap bagian satu lantai dengan pintu lift berukir berbeda; penunjuk lantai ikut guliran; RSVP = nama tamu di papan kuningan;
ucapan = kotak surat lobi. Menggantikan "Pesta Art Deco" di antrean lama.

## 5. `ukir-jati` (Ukir Jati, template 38)

Konsep: papan jati polos; usapan tamu memahat, serpih kayu beterbangan, dan sulur ukiran tumbuh sampai papan itu menjadi gebyok kalian.
Gaya: ukiran sulur dan daun berlapis dalam, kayu jati, sepuhan emas dan merah tua, cahaya samping yang bergerak supaya reliefnya terasa.
Ornamen terpadat di seri ini. Beda dari `jawa` dan `popup-jawa`: tidak ada prosesi atau tokoh, kayunya yang bercerita.
Foto di relung ukir bersudut; kisah = panel relief; RSVP = nama tamu dipahat; ucapan = daun ukir yang bertambah.

## Task

Nomor migrasi 0055 sampai 0059, urutan 32 sampai 36. Langkah kerja dan daftar periksa mengikuti P1 sampai P7 di `seri-pesta.md`.

- [x] A1 `tinta-pualam`. Sudah di-merge ke `main` dan tayang
- [x] A2 `retak-emas`. Sudah di-merge ke `main` dan tayang
- [x] A3 `taman-kubis`. Sudah di-merge ke `main` dan tayang
- [x] A4 `menara-emas`. Sudah di-merge ke `main` dan tayang
- [x] A5 `ukir-jati`. Commit di `feat/ukir-jati`, belum di-merge

Seri selesai 2026-12-25. L1 sampai L5 dan A1 sampai A4 sudah di-merge dan tayang atas izin user; yang menunggu izin tinggal `ukir-jati`.
Kesepuluhnya belum diuji di HP sungguhan. Berikutnya: F1 di `seri-bunga.md`.

### Catatan teknis `tinta-pualam`

- `arsir.ts` + `marmer.ts` = mesin kertas marmer (WebGL 2, tanpa pustaka). Tiap piksel ditarik mundur melewati sisir dan jari ke letak tinta
  semula, lalu warnanya dihitung, jadi uratnya tajam di semua ukuran. Tarikan jari disimpan sebagai peta pergeseran 16 bit.
- `resep.ts` memisahkan palet dan pola; `<Kertas pola palet>` mencetak lembar saat hampir terlihat lewat satu konteks (`percetakan.ts`),
  jadi puluhan pola tidak menambah unduhan. Tanpa WebGL semuanya memakai `cadangan.webp`.
- Kanvas WebGL dibuat di dalam efek, bukan di JSX: konteks yang sudah dilepas tidak bisa dipakai lagi oleh elemen yang sama.
- Jadwal pembuka ada di `PENUH` (`pintu.tsx`) dan `--t-hadir` (`sampul.css`); ubah keduanya. Pola dirender ke berkas lewat `alat/bak.mjs`.
- Sisa: HP Android dan iPhone sungguhan (beban GPU, tarik tinta, suara), RSVP dan doa bertoken ke Supabase.

### Catatan `retak-emas`

- `retak.ts` menghitung pecahan (belahan garis berulang, benih = hasil tetap), `glasir.ts` melukis porselen dan emas di kanvas 2D. Unduhannya
  hanya tujuh motif 640 px; semua bingkai, latar, dan papan tulisan dilukis dari situ. Muatan awal 793 KB.
- `cetak.ts`: kanvas dicetak dicicil saat hampir terlihat, emasnya mengalir sekali, lalu diam. `rakit.ts`: keping yang diseret dan menempel.
- Pembuka dan sampul memakai `bidangSampul()` yang sama, jadi retaknya tidak bergeser saat pembuka memudar.
- Minta motif "key fret" ke AI menghasilkan bentuk mirip swastika. Larang eksplisit dan periksa tiap motif kisi.
- Sisa: HP sungguhan (seret keping, suara, panas), RSVP dan doa bertoken ke Supabase.

### Catatan `taman-kubis`

- Tiap lukisan dibelah `alat/belah_tk.py` menjadi 80 bidang cembung yang mengikuti garis lukisnya, lalu dicocokkan dengan lukisan sebelumnya
  (warna, letak, luas). Hasilnya `bidang-lukis.ts`; jangan disunting tangan. Ganti gambar = jalankan ulang skripnya.
- `arus.tsx`: satu kanvas WebGL menempel di layar, di atas latar bagian dan di bawah kertas tulisan. Saat diam yang terlihat `<img>` biasa.
  Tanpa WebGL atau gerak dikurangi, semua lukisan langsung utuh. Bagian tanpa lukisan di antaranya membuat rombongannya bubar dulu.
- `kuas.ts` dan `panel.tsx` melukis latar, kertas, dan bingkai dari sembilan lembar motif 400 px, dicicil lewat `cetak.ts`.
- Jadwal pembuka ada di `JADWAL` (`pintu.tsx`) dan `--t-hadir` (`dasar.css`); ubah keduanya.
- Sisa: HP sungguhan (sapuan, beban GPU, suara), RSVP dan doa bertoken ke Supabase.

### Catatan `menara-emas`

- Tamu naik ke atap di pembuka, lalu turun lantai demi lantai lewat guliran sampai lobi. Nomor lantai dihitung dari bagian yang ada.
- `lantai.tsx`: `Lantai` (sepasang pintu, terbuka setelah dua pertiganya terlihat; tanpa JS atau gerak dikurangi langsung terbuka) dan `Papan`.
  Kilau pintu memakai topeng `kilau-*.webp` dari `alat/proses_me.py`; ganti gambar pintu = jalankan ulang skripnya.
- `jeruji.ts` menggambar kisi lipat di kanvas hanya saat bergerak. `galeri.tsx` memakai guliran bawaan peramban untuk sekat lipatnya.
- Jadwal pembuka ada di `PENUH` (`pintu.tsx`) dan `--naik`, `--lama`, `--pintu`, `--t-hadir` (CSS); ubah semuanya.
- Sisa: HP sungguhan (tarik tuas, suara, panas), RSVP dan doa bertoken ke Supabase.

### Catatan `ukir-jati`

- Semua ukiran dihitung, bukan foto. `motif.ts` menyusun peta tinggi dan peta cat dari sembilan keping dan empat pita, `bentuk.ts` berisi
  susunan tiap bagian (benih sama = hasil sama), `arsir.ts` menghitung cahaya, lekuk gelap, bayangan, serat, dan sepuhannya.
- `relief.tsx` mencetak tiap ukiran dua kali (cahaya kiri dan kanan) lalu hanya memudarkannya silang saat digulir. Tanpa WebGL, `manual.ts`
  menghitung ukiran yang sama di CPU. Memahat = topeng yang menurunkan papan rata sampai ke peta tingginya.
- Peta tinggi baru: minta ke AI "grayscale heightmap for CNC bas-relief" lalu olah lewat `alat/proses_uj.py`.
- Jadwal pembuka ada di `PENUH`/`SINGKAT` (`pintu.tsx`), `--t-hadir` (`dasar.css`), dan `sampul.css`; ubah semuanya.
- Sisa: HP sungguhan (pahat, beban GPU, suara), RSVP dan doa bertoken ke Supabase.
