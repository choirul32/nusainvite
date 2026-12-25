# Ide template baru & checklist isi undangan

Dokumen kerja untuk merancang template undangan berikutnya. Bagian 1 berisi ide konsep,
bagian 2–4 adalah bahan siap copy (checklist isi, skema data, dan syarat teknis).

Template yang sudah ada: `boarding-pass`, `biru`, `bunga`, `jawa`, `tiket-konser`, `surat-cinta`, `cat-air`, `popup-jawa`, `pagelaran-wayang`, `peta-petualangan`, `rapor-cinta`, `diorama-kertas`, `taman-sari`, `poster-tur`, `galeri-seni`, `sampul-majalah`, `lampung-pepadun`, seri adat `payung-geulis`, `taman-jepun`, `suntiang`, `palang-pintu`, `layar-pinisi` (`seri-adat.md`), seri taman `rumah-mawar`, `telaga-teratai`, `ladang-matahari`, `rimba-anggrek`, `taman-wijayakusuma` (`seri-taman.md`), `pasar-malam` (`seri-pesta.md`), `gerbang-cahaya`, `kain-sutra`, `kebun-senja`, `malam-perdana`, `rasi-kita` (`seri-laris.md`), `tinta-pualam`, `retak-emas`, `taman-kubis`, `menara-emas`, `ukir-jati` (`seri-abstrak.md`), `dinding-bunga`, `batik-buketan`, `herbarium`, `lukisan-lama`, `permadani-bunga` (`seri-bunga.md`)
(komponen produksi di `app/(publik)/u/_template/tiket-konser.tsx`, dipasang ke data dasbor;
demo mandiri lama tetap di `public/tiket-konser/`). Ide di bawah dipilih agar tidak mengulang konsep tersebut.

NEXT audit template (keputusan user 2026-12-23), satu template per sesi, diawali grill konsep:
1. ✅ `bunga`: desain ulang "Merangkai Buket" selesai 2026-12-23 (lihat bagian `bunga` di bawah).
2. ✅ `jawa`: desain ulang "Prosesi Jawa" selesai 2026-12-23 (lihat bagian `jawa` di bawah).
3. ✅ `cat-air`: pembuka "tamu melukis" selesai 2026-12-23 (lihat NEXT `cat-air` di bawah).
4. **Port ke produksi**: ✅ `taman-sari`, `poster-tur`, `galeri-seni`, dan `sampul-majalah` 2026-12-23 (lihat NEXT di bawah). Semua template di
   beranda kini bisa dipesan.
5. ✅ `popup-jawa`, `rapor-cinta` masuk beranda 2026-12-23. Kartu beranda di `app/(publik)/katalog.ts`; tes katalog menjaga
   agar semua template aktif punya kartu.

NEXT `boarding-pass` (desain ulang 2026-12-23, `app/(publik)/u/_template/boarding-pass/`, demo `/demo/boarding-pass`):
gaya maskapai retro 60-an "Love Airlines", tetap mendatar, maksimal 7 layar geser. Menggantikan desain Biru Senja untuk
semua undangan, termasuk kode lama `biru`. Ukuran memakai em dari `.lv-layar`, jadi isi panjang dikecilkan `korsel.tsx`.
Sisa: uji di HP Android (layar penuh + kunci mendatar) dan iPhone; uji RSVP sukses ke Supabase lalu QR asli muncul di tiket.

NEXT `tiket-konser`: diuji 2026-12-23 di emulasi 360 px (foto, tamu bertoken, nama panjang, RSVP, `prefers-reduced-motion`);
sisa: buka satu undangan asli di HP Android dan iPhone (termasuk suara Encore).

NEXT `surat-cinta` (port 2026-12-18, `app/(publik)/u/_template/surat-cinta/`, migrasi 0024 sudah jalan): teks dibuat netral
(tanpa salam/ayat; isi kutipan dari dasbor). Stiker pembuka selalu foto kotak (belum ada hapus latar saat upload).
Sisa: uji POST RSVP/ucapan sukses ke Supabase, gyro iOS di perangkat asli, pembaca layar;
musik belum merunduk saat efek suara (demo punya ducking).

NEXT `cat-air` (pembuka baru 2026-12-23, `app/(publik)/u/_template/cat-air.tsx` + `cat-air/`, demo `/demo/cat-air`):
kertas bersketsa pensil menutup sampul asli; tamu mengusap layar sampai 40% terusap, lalu sisanya terisi sendiri (atau tombol
"Lukiskan untuk saya"). Sketsa digambar di kanvas dari letak elemen `data-sketsa`/`data-pensil`. Bunga = ilustrasi AI (Astrocade)
di `public/cat-air/`, musik mulai di sentuhan pertama, pembuka dilewati saat kembali dari kirim RSVP/ucapan.
Diuji headless 320, 360, 1280 px (sentuhan, nama panjang, tanpa foto, undangan umum, reduced-motion).
Sisa: migrasi 0033 (otomatis saat deploy); cek di HP Android dan iPhone (kelancaran usapan, suara, RSVP bertoken).

NEXT `poster-tur` (konsep baru + port 2026-12-23, `app/(publik)/u/_template/poster-tur.tsx` + `poster-tur/`, demo `/demo/poster-tur`):
hasil grill: pembuka sablon (dua tarikan rakel: merah, lalu hitam), ucapan = stiker di dinding, tanpa foto = poster inisial,
tinta merah saja. Foto diraster halftone di kanvas (`halftone.ts`), harus same-origin (`/api/gambar`). Kelas CSS berawalan `sn-`
karena `pt-` sudah dipakai `peta-petualangan`. Diuji headless 320, 360, 390, 844x390, 1280 px (nama panjang, 3 acara, tanpa foto,
foto terang, undangan umum, isi kosong, reduced-motion).
Sudah di produksi 2026-12-23 (migrasi 0035 jalan). Sisa: cek di HP Android dan iPhone (kelancaran tarikan, suara, RSVP dan ucapan bertoken).

NEXT `galeri-seni` (konsep baru + port 2026-12-23, `app/(publik)/u/_template/galeri-seni.tsx` + `galeri-seni/`, demo `/demo/galeri-seni`):
hasil grill: pembuka senter di museum gelap (lampu menyala setelah 60% lukisan tersinari, atau lewat tombol), gulir biasa dengan
lampu per karya, dinding hijau/merah/biru tua, tanpa foto = lukisan bunga berinisial. Foto sampul dan potret dilukis ulang di kanvas
(`cat-minyak.ts`, Kuwahara), harus same-origin. Galeri punya kaca pembesar; tamu bisa membuat potret berbingkai (tidak diunggah).
**Lukisan tamu** disimpan sebagai teks goresan di `ucapan.lukisan` (`lib/lukisan.ts`, maks. 4.000 huruf), langsung tampil, dan bisa
disembunyikan/dihapus bersama ucapannya di tab Ucapan dasbor. Paspor, pemandu audio, sertifikat, favorit, dan mode malam dibuang.
Diuji headless 320, 360, 390, 844x390, 1280 px (nama panjang, 3 acara, tanpa foto, undangan umum, reduced-motion).
Sudah di produksi 2026-12-23 (migrasi 0036 jalan). Sisa: cek di HP Android dan iPhone (senter, suara, kamera, lukisan dan RSVP bertoken).

NEXT `sampul-majalah` (konsep baru + port 2026-12-23, `app/(publik)/u/_template/sampul-majalah.tsx` + `sampul-majalah/`, demo `/demo/sampul-majalah`):
hasil grill: majalah terbungkus plastik (tarik pita sobek), biru kobalt, halaman dibalik ke samping dengan lipatan kertas (isi panjang
digulir di dalam halaman), tamu jadi sampul (tidak diunggah), teka-teki silang dari data undangan, surat utama dipilih otomatis.
**Foto tanpa latar**: slot baru `p1`/`p2` (`potong_mempelai1/2` di config), dibuat di dasbor tab Mempelai (`PotongLatar.tsx`) dengan
MODNet di Web Worker (`public/potong/`, CSP WebAssembly hanya di folder itu). Mengganti foto mempelai membuang potongannya. Tanpa dua
potongan, sampul memakai foto biasa, lalu inisial. Slot ini bisa dipakai template lain (mis. stiker `surat-cinta`).
Diuji headless 320, 360, 390, 844x390, 1280 px (sentuhan, nama panjang, 3 acara, tanpa foto, undangan umum, reduced-motion) dan alat
potong di build produksi dengan unggahan tiruan.
Sudah di produksi 2026-12-23 (migrasi 0037 jalan). Sisa: simpan foto tanpa latar ke storage sungguhan; cek di HP Android dan iPhone (balik halaman,
suara, papan ketik TTS, RSVP dan ucapan bertoken).

NEXT `taman-sari` versi gouache (selesai 2026-12-24, `app/(publik)/u/_template/taman-sari.tsx` + `taman-sari/`, demo `/demo/taman-sari`):
- Alur: pintu gapura digeser/diketuk → kolam (nama saat senja, jadwal saat malam, doa) → kanal dengan perahu yang ikut scroll
  dan merapat di dermaga RSVP → kado → penutup fajar. Perahu = `position: sticky` di `.ts-kanal`, berhenti sendiri di ujungnya.
- Kolam: lilin doa diseret ke air (tombol tetap ada), koi mendekat saat air diketuk, usap menyamping = tabur melati, kunang-kunang.
- Aset: istana-b, bingkai-a, pintu-a, perahu-a, teratai-b, lentera-b, lorong-b, dermaga-a, koi a+b (pilihan user 2026-12-24).
  Kandidat di `marketing/sumber-template/taman-sari/kandidat/` (tidak di-commit). Demo HTML lama dihapus dan dialihkan.
- Diuji headless 320 (`prefers-reduced-motion`), 360, 1280 px dengan data demo.
Sisa: cek di HP Android dan iPhone (geser pintu, seret lilin, kelancaran air, RSVP dan doa bertoken ke Supabase).

## 1. Ide template

| Kode | Konsep | Interaksi khas | Effort |
| --- | --- | --- | --- |
| `surat` | Surat cinta: amplop, kertas lipat, segel lilin | Amplop terbuka, surat terurai, RSVP = "balas surat" | Sedang |
| `kabar` | Koran pernikahan: headline, kolom, edisi hari-H | Ticker "EXTRA!", foto hitam-putih, klasifikasi | Sedang |
| `vinyl` | Piringan hitam: turntable, liner notes, tracklist | Vinyl berputar, tonearm, kisah = daftar track | Sedang |
| `astronomi` | Langit malam: bintang, fase bulan, rasi | Starfield, garis konstelasi = milestone kisah | Sedang |
| `batik` | Batik Nusantara: sogan/indigo, parang, ornamen | Pembatas motif, silhouette wayang halus | Sedang |
| `jam` | Jam pasir: waktu, lapisan pasir | Pasir jatuh, timeline = lapisan waktu | Rendah |
| `kafe` | Menu kafe: menu board, kopi, catatan tangan | Jam acara = menu, RSVP = "reservasi meja" | Rendah |
| `bioskop` | Poster film: now showing, film strip | Galeri = film strip, RSVP = "pesan tiket" | Sedang |
| `herbarium` | Bunga kering di kertas specimen | Foto galeri = kartu specimen, pita | Rendah |
| `deco` | Art Deco: emas, geometri, simetris | Bingkai emas, ornamen kipas | Rendah |
| `jawa` ✅ | Prosesi adat Jawa gaya cap batik, indigo dan sogan | Tirai janur, kendi menuang, lempar gantal, RSVP = beli dawet | Sedang |
| `lampung-pepadun` ✅ | Kain tapis Lampung Pepadun, sulam benang emas | Ketuk siger, penari Cangget, RSVP = nama tamu disulam, ucapan = motif | Tinggi |

### `jawa` — desain ulang "Prosesi Jawa" (keputusan grill 2026-12-23)

- Konsep: tiap bagian undangan adalah satu prosesi adat. Gunungan, wayang, pendopo, dan kolam tidak dipakai (milik template lain).
- Pemetaan: pembuka = tarub dan janur disibak; mempelai = siraman (kendi); hitung mundur = midodareni (bintang);
  acara = ijab dan resepsi; kisah = panggih (dua gantal bertemu); galeri = dulangan (tampah);
  RSVP = dodol dawet (bayar kreweng, terima dawet); kado = kacar-kucur; ucapan = sungkeman.
- Teks prosesi hanya makna singkat, tidak menyatakan pasangan menjalankannya. Jadwal asli tetap dari dasbor.
- Gulir ke bawah. Warna indigo tua, cokelat soga, putih mori. Musik dari dasbor, efek suara kecil + tombol bisu.
- Ilustrasi: AI (Astrocade) gaya cap batik, datar dengan isen-isen, satu benda per berkas transparan. Tanpa sosok pengantin.
- Undangan lama berkode `jawa` ikut desain baru; kode lama dihapus.

- Kode: `_template/jawa.tsx` + `_template/jawa/` (data dan form memakai modul `popup-jawa`, kalender dari `bunga`),
  aset `public/jawa/` (±680 KB, dimuat bertahap), demo `/demo/jawa`, migrasi `0032_jawa_prosesi.sql`.
- Diuji headless 320, 360, 1280 px: nama panjang, tanpa foto, undangan umum, RSVP pratinjau, reduced-motion.

NEXT: [ ] migrasi 0032 (otomatis saat deploy), [ ] uji RSVP dan doa bertoken ke Supabase, [ ] cek di HP Android dan iPhone.

### `lampung-pepadun` — "Kain Tapis" (keputusan grill 2026-12-24)

- Seri adat: Pepadun dulu, `lampung-saibatin` menyusul sebagai template terpisah dengan kode dasar yang sama. Data, RSVP, ucapan, dan kado
  dipakai bersama; pembuka, ilustrasi, dan warna khusus per adat. Pepadun = siger 9 lekuk, putih; Saibatin = siger 7 lekuk, merah. Jangan dicampur.
- Gaya: sulam benang emas di kain tapis. Pembuka marun gelap, isi putih-emas dengan aksen merah.
- Pembuka 7-9 detik: ketuk siger, motif tersulam, kain tersibak, 4-6 penari dan payung putih-kuning masuk, siger bersinar, kedua mempelai
  (foto tanpa latar `p1`/`p2`) naik di bawah siger, nama tersulam. Cadangan: foto sampul dalam bingkai tapis.
  Tombol Lewati selalu ada; kunjungan berikutnya dan reduced-motion memakai versi singkat.
- Suara: tabuhan perunggu pendek, lalu berpindah halus ke lagu dasbor; ada tombol bisu.
- Isi: satu kain yang terbentang saat digulir, pita motif berbeda per bagian. RSVP menyulam nama tamu; ucapan = motif yang bisa diketuk.
- Tambahan: ulangi pembuka, salam bahasa Lampung, simpan kain jadi gambar.
- Akurasi: siger, busana, motif, dan salam dicek ke sumber; yang tidak terbukti tidak dipakai.
- Aset: Astrocade, 2 kandidat per aset, user memilih. Demo memakai pasangan fiktif berbusana Pepadun.

- Hasil riset: penari Cangget memakai tanggai, bukan kipas; payung putih dan kuning; tanpa melati; jangan menyebut "kulintang". "Tabik pun" dan
  bentuk depan siger belum terverifikasi, perlu dicek penutur Lampung. Tiap gambar siger dihitung lekuknya (AI sering membuat 7).
- Kode: `_template/lampung-pepadun.tsx` + `_template/lampung/`: `adat.ts` = pembeda per adat, `sulam.ts` + `motif.ts` + `huruf.ts` = mesin
  sulam, `kain-tamu.ts` = kain RSVP dan gambar yang disimpan tamu, `linimasa.ts` = waktu gerak dan bunyi. Aset `public/lampung/`,
  demo `/demo/lampung-pepadun`, migrasi `0038_template_lampung_pepadun.sql`. Data dan form memakai modul `popup-jawa`.
- Alat "Foto tanpa latar" memotong sampai paha (rasio 2,3) bila template undangan `lampung-pepadun`, selain itu sampai pinggang (1,35).
- Kilap siger memakai salinan gambar yang lebih terang, bukan `mask` CSS (mask membuat pembuka tersendat 0,3-0,4 detik).
- Diuji headless 320, 390, 768, 844x390, 1280 px: nama panjang, foto potongan asli, tanpa foto, undangan umum, data minim, batas RSVP lewat,
  RSVP dan doa pratinjau, simpan gambar kain, putar ulang, bisu, reduced-motion.

- Huruf judul Elsie Swash Caps, kecuali I dan E dari Elsie biasa (`unicode-range`): versi hiasnya terbaca "İbu" dan "εka".

Sudah di produksi 2026-12-24 (migrasi 0038 jalan, langsung dijual atas keputusan user).

NEXT: [ ] cek orang Lampung: bentuk depan siger, busana, dan salam "Tabik pun" (terbukti dipakai sebagai salam pembuka, artinya belum
bersumber; belum dipasang, keputusan user 2026-12-24); [ ] HP Android dan iPhone sungguhan; [ ] RSVP dan doa bertoken ke Supabase;
[ ] Saibatin.

### `bunga` — desain ulang "Merangkai Buket" (keputusan grill 2026-12-23)

- Konsep: toko bunga. Tiap bagian menambah satu jenis bunga ke buket; RSVP hadir mengikat pita dan memasang kartu nama tamu.
- Bunga per bagian: dasar = eukaliptus, mempelai = peoni, acara = sedap malam, kisah = anggrek, galeri = krisan,
  amplop = lili, RSVP = pita + baby's breath. Bagian kosong dilewati tanpa membuat buket terlihat bolong.
- Buket kecil di pojok bawah selama gulir, buket penuh tampil besar di RSVP. Navigasi gulir ke bawah.
- Pembuka: kertas bungkus terlipat berlabel "Untuk: <tamu>", diketuk lalu membuka; musik mulai di sini.
- Tambahan: ucapan jadi kartu bunga, arti tiap bunga (teks tetap), bunyi kertas/gunting + tombol bisu, simpan buket jadi gambar.
- Ilustrasi: AI (Astrocade), gouache modern, satu tangkai per berkas, WebP transparan. Kertas, pita, dan kartu = SVG/CSS.
- Warna: segar pasar bunga (hijau daun, merah muda cerah, kuning, latar putih kebiruan), bukan krem.

- Kode: `_template/bunga.tsx` + `_template/bunga/` (data dan form memakai modul `popup-jawa`), aset `public/bunga/` (set A, ±330 KB),
  demo `/demo/bunga`, migrasi `0031_bunga_merangkai_buket.sql`. Letak tangkai dan pita ada di `rangkai.ts`, dipakai tampilan dan PNG unduhan.
- Diuji headless 320, 360, 1280 px: nama panjang, tanpa foto, undangan umum, RSVP pratinjau, unduhan PNG, reduced-motion.

NEXT: [x] migrasi 0031 (otomatis saat deploy, 2026-12-23), [ ] uji RSVP bertoken ke Supabase dan simpan gambar di Android/iPhone, [x] kartu `bunga` di beranda (2026-12-23).

### `popup-jawa` — port dibuat (2026-12-22)

Referensi pasar: riungin.id/invitations. Mereka punya 21 tema biasa dan 28 "Undangan
Pop-Up 3D" per adat. Pop-up mereka: amplop bertekstur (inisial, ornamen emas, tanggal),
tombol "Buka undangan", lalu diorama ilustrasi cat air berlapis (sawah, pendopo, wayang,
bunga depan) dan kartu nama/tanggal. Isinya satu layar saja, tanpa RSVP/ucapan. Tema
biasa mereka (mis. "Little Us") berisi 10 bagian standar, interaksinya setara template kita.
**Celah:** gabungkan pembuka pop-up 3D dengan undangan lengkap yang interaktif.
Yang ditiru hanya mekanik dan gaya. Ilustrasi riungin tidak dipakai.

Keputusan:
- Cakupan: demo HTML mandiri dulu (§4–§5), port ke produksi di task terpisah.
- Adat: Jawa. Gaya: lukisan cat air hangat (krem-hijau, sawah, pendopo, kamboja).
- Pembuka: amplop "Kepada Yth. <nama>" (`?to=`), lalu segel lilin diketuk/ditarik, tutup
  amplop flip 3D, kartu naik, dan diorama mengembang lapis demi lapis seperti buku pop-up.
- Isi: tiap bagian jadi halaman pop-up yang terbuka saat di-scroll: mempelai + orang tua,
  akad & resepsi + hitung mundur, galeri (polaroid terselip di diorama), kisah cinta (timeline).
- Ucapan tamu: bunga kamboja yang jatuh dan menempel di diorama, diketuk untuk membuka kartu.
- RSVP dan kado interaktif: animasi stempel saat RSVP, amplop digital membuka saat diketuk,
  salin rekening.
- Audio: gamelan lembut setelah amplop dibuka, SFX kertas/segel, getar halus, tombol bisu.
- Tidak dipakai: parallax gyroscope, mini game/kuis.
- Ilustrasi: lapisan transparan di-generate lewat skill `sprite-gen` (latar langit/gunung,
  sawah, pendopo, tokoh/wayang, bunga depan), lalu dirapikan.
- Performa: muatan awal ≤ 1,5 MB, lapisan WebP ≤ 200 KB, musik dimuat setelah amplop
  dibuka, `prefers-reduced-motion` dihormati.

Lapisan ilustrasi (disetujui 2026-12-22; GPT lewat `sprite-gen`, 2 kandidat per lapisan;
potret 900×1600, WebP ≤ 200 KB; amplop, segel, polaroid, dan kartu dibuat dengan SVG/CSS):

| Berkas | Isi | Latar |
| --- | --- | --- |
| `l1-langit.webp` | Langit krem-peach saat fajar, dua gunung berapi biru-hijau berkabut, burung kecil | Opaque |
| `l2-sawah.webp` | Sawah terasering, pohon kelapa, pematang (55% bawah) | Transparan |
| `l3-pendopo.webp` | Pendopo joglo, atap tumpang, janur kuning, tangga batu | Transparan |
| `l4-tokoh.webp` | Pengantin Jawa (paes ageng, beskap-blangkon) tampak samping, wajah samar | Transparan |
| `l5-bunga.webp` | Bingkai depan: kamboja, daun pisang, melati di pojok bawah/samping, tengah kosong | Transparan |
| `kamboja.webp` | Satu kuntum kamboja 256 px (ucapan tamu) | Transparan |

Gaya dasar semua prompt: "soft traditional watercolor illustration, warm cream and sage-green
palette with muted gold accents, visible paper grain and pigment blooms, gentle wet edges,
storybook pop-up diorama layer, no text, no watermark".

NEXT:
- [x] Generate 6 lapisan (2026-12-22, lewat Astrocade `generate_image`, bukan `sprite-gen`). Kandidat a/b di
  `marketing/sumber-template/popup-jawa/kandidat/`; terpilih: langit-b, sawah-a, pendopo-b, tokoh-b,
  bunga-b, kamboja-a. Hasil kompres di `public/popup-jawa/` (total ±0,9 MB): langit 900×1601 126 KB,
  sawah 760×998 182 KB, pendopo 900×812 195 KB, tokoh 700×1067 193 KB, bunga 760×1356 167 KB,
  kamboja 256 px 15 KB. Sawah dan bunga diperkecil ke 760 px dan piksel alpha < 10 dikosongkan supaya ≤ 200 KB.
- [x] Demo `public/popup-jawa/index.html` (2026-12-22) + README + redirect `/popup-jawa`. Diuji headless di 360×740:
  alur amplop → diorama, 9 lembar, doa, RSVP + stempel, kado, lightbox, `?mode=umum`, reduced-motion; muatan awal ±1,2 MB.
  Belum ada: QR check-in (dari server saat port).
- [x] Port ke `app/(publik)/u/_template/popup-jawa.tsx` + folder `popup-jawa/` (per bagian, CSS di bawah `.pj-akar`),
  migrasi `0026_template_popup_jawa.sql`, tes katalog diperbarui. Ilustrasi dan font dipakai dari `public/popup-jawa/`.
  Beda dari demo: kutipan dari dasbor (tanpa ayat bawaan), RSVP/ucapan benar-benar terkirim, QR check-in dari data tamu,
  kalender per sesi (.ics), galeri maksimal 5 polaroid di meja (sisanya lewat lightbox), `minimum-scale=1` belum ada
  (viewport global di `app/_bersama/dokumen.tsx`).
  `/demo/popup-jawa` dicek headless 360×740 (CDP): amplop → diorama → 8 lembar, tanpa scroll horizontal, tanpa error konsol.
- [ ] NEXT (migrasi 0026 sudah jalan): cek dengan foto asli + tamu ber-token di HP (galeri, stempel,
  kartu check-in). `minimumScale: 1` ditambahkan di viewport global (2026-12-22).

### `pagelaran-wayang` — port dibuat (2026-12-22)

Komponen `app/(publik)/u/_template/pagelaran-wayang.tsx` + folder `pagelaran-wayang/` (CSS di bawah `.pw-akar`),
migrasi `0027_template_pagelaran_wayang.sql`, demo `/demo/pagelaran-wayang`. Mesin gerak panggung (`gerak-panggung.ts`)
dan markup wayang (`ringgit.ts`, diekstrak dari demo) sama dengan demo; data umum memakai `susun()` Pop-up Jawa.

Keputusan port (grill 2026-12-22):
- Keterangan babak 1-4 diisi dari Kisah dasbor (momen 1-4); sisanya kalimat umum tanpa nama/tempat.
- Aksara Jawa nama dihilangkan (risiko ejaan). Pasaran Jawa dihitung otomatis dari tanggal sesi.
- Potret mempelai diberi filter duotone sogan (`#pw-sogan`); galeri tetap warna asli.
- Busana: teks dresscode dasbor saja (tanpa kotak warna).
- RSVP dan ucapan terpisah (demo menggabungkannya); musik dasbor, atau gamelan slendro sintesis bila kosong.

Dicek headless 360×740 (CDP): gerbang → panggung 13 titik → 7 bab, tanpa scroll horizontal, tanpa error konsol;
potret dengan foto diuji dengan menyisipkan foto demo.
- [ ] NEXT (migrasi 0027 sudah jalan 2026-12-22, otomatis lewat `vercel-build`): cek dengan foto asli + tamu ber-token di HP
  (RSVP terkirim, kartu check-in, ucapan), gyro tidak dipakai; cek di iPhone (sticky + `svh`).

### `peta-petualangan` — port dibuat (2026-12-22)

Komponen `app/(publik)/u/_template/peta-petualangan.tsx` + folder `peta-petualangan/` (CSS di bawah `.pt-akar`),
migrasi `0028_template_peta_petualangan.sql`, demo `/demo/peta-petualangan`. Data umum memakai `susun()` Pop-up Jawa.

Keputusan port (grill 2026-12-22):
- Kelas dan statistik karakter: teks umum netral (Penjelajah/Navigator, 99-100%), karena tidak ada kolomnya di dasbor.
- Peta selalu 4 titik: 3 momen Kisah (sisanya kalimat umum) + kastil hari-H; stage Kisah hanya momen yang diisi.
- Kelangkaan relik otomatis menurut urutan foto. Stage tanpa data dilewati, nomor dan XP menyesuaikan (total tetap 100).
- Tombol bagikan dihapus (tautan tamu berisi token pribadi). Tombol suara mematikan BGM dan efek sekaligus.

Dicek headless di build produksi (360x740 dan 320x568): undangan umum serta pratinjau dengan tamu, foto, dan galeri.
- [ ] NEXT: cek dengan foto asli + tamu ber-token di HP (RSVP terkirim, kartu check-in, ucapan) dan di iPhone.

### `rapor-cinta` — port dibuat (2026-12-22)

Komponen `app/(publik)/u/_template/rapor-cinta.tsx` + folder `rapor-cinta/` (CSS di bawah `.rc-akar`),
migrasi `0029_template_rapor_cinta.sql`, demo `/demo/rapor-cinta`. Data umum memakai `susun()` Pop-up Jawa.

Keputusan port (grill 2026-12-22):
- Slider "dulu": ilustrasi anak bawaan (jenisnya dari kata putra/putri di isian orang tua); "sekarang": foto dasbor.
- Kuis: maksimal 3 soal otomatis dari data (tanggal, tahun momen Kisah, lokasi); soal tanpa data dilewati.
- Stiker ucapan disimpan di kolom baru `ucapan.stiker` ("jenis:x:y", `lib/stiker.ts`). Ucapan tanpa stiker mendapat
  posisi tetap dari id-nya; papan menampilkan 24 terbaru, daftar di bawahnya memuat semuanya.
- Catatan wali kelas = kutipan dasbor (kalimat netral bila kosong). Tombol bagikan dihapus; musik hanya dari dasbor.

Dicek headless (320, 360, 390 px): undangan umum serta pratinjau dengan tamu, foto, galeri, dan seret stiker.
- [x] Deploy 2026-12-23 (`/demo/rapor-cinta` 200).
- [ ] NEXT: cek tamu ber-token di HP (RSVP, stiker terkirim) dan iPhone.

### `diorama-kertas` — port dibuat (2026-12-23)

Komponen `app/(publik)/u/_template/diorama-kertas.tsx` + folder `diorama-kertas/` (CSS di bawah `.dk-akar`),
migrasi `0030_template_diorama_kertas.sql`, demo `/demo/diorama-kertas`. Data umum memakai `susun()` Pop-up Jawa.

Keputusan port (grill 2026-12-23):
- Kisah memakai ilustrasi bawaan bergiliran (kampus, senja, keluarga); momen terakhir selalu gerbang bunga.
- Potret tanpa foto: ilustrasi kertas, jenisnya dari kata putra/putri di isian orang tua (sama dengan Rapor Cinta).
- Giroskop hanya di HP yang tidak meminta izin sensor (Android); iPhone cukup usapan.
- Musik dasbor, atau kotak musik sintesis bila kosong. Tombol bagikan dihapus; "Putar Ulang Pembuka" dipertahankan.
- Adegan lorong dan bab tanpa data dilewati; nomor bab menyesuaikan.

Dicek headless di build produksi (320x568, 360x740, 390x844): undangan umum serta pratinjau dengan tamu, foto, galeri,
nama dan kutipan panjang. Giroskop belum diuji (tidak ada sensor di headless).

Perombakan gerak (grill 2026-12-23, keluhan "kaku dan lemot"):
- Kamera berpegas (`kamera.ts`): kecepatan jari terbawa, jentikan pendek dihitung, sentuhan baru menyela penerbangan.
- Lapis lorong memakai `will-change` dan kertasnya dipersempit; ayunan hanya di adegan yang dituju. Gerak baru di `gerak.css`.
- Lorong 4 adegan: gerbang dilebur, tombol Masuk ada di adegan terakhir yang punya data.
- iPhone bergoyang otomatis tanpa dialog izin sensor (menggantikan "cukup usapan" di atas).
- Halaman: kartu pop-up mengikuti gulir (`animation-timeline`, ada cadangan), foto jatuh + lightbox seret, amplop bertahap, RSVP terlipat jadi tiket, kelopak.
- `/diorama-kertas` dialihkan ke `/demo/diorama-kertas`; demo HTML dihapus.
- Ukuran headless (Chrome desktop, build produksi, 390x844 DPR 3): teks tujuan terbaca ±850 → ±300 ms; median frame 19 → 6 ms (CPU 4x: 27 → 17 ms).
- [ ] NEXT: coba di HP Android dan iPhone asli (kelancaran, goyang otomatis, RSVP dan doa tamu ber-token).

### Tiga rekomendasi

1. **`surat`** — paling personal, cocok untuk pasangan yang ingin kesan intim.
2. **`kabar`** — sangat beda secara visual, murah dibuat, mudah dipahami orang tua.
3. **`vinyl`** — paling kuat untuk pasangan muda, cocok dengan backsound dan kisah per track.

Hindari `herbarium` bila ingin cepat: terlalu dekat dengan `bunga`.

## 2. Isi undangan — checklist

### P0 — wajib ada

- [ ] Sampul: nama pasangan, tanggal, nama tamu dari `?to=`, tombol buka, tombol musik
- [ ] Profil mempelai: nama lengkap, orang tua, Instagram, foto
- [ ] Acara: nama sesi, tanggal + jam, zona waktu, lokasi, tombol Google Maps
- [ ] RSVP: per sesi, hadir/tidak, jumlah orang, batas RSVP, QR check-in
- [ ] Ucapan & doa: daftar ucapan + form kirim
- [ ] Penutup + kredit/footer

### P1 — hampir selalu dipakai

- [ ] Hitung mundur ke sesi terdekat
- [ ] Kutipan/ayat + sumber
- [ ] Kisah (maks. 4 momen)
- [ ] Galeri (maks. 6 foto + keterangan)
- [ ] Amplop digital: rekening + tombol salin, alamat kado, QRIS
- [ ] Live streaming
- [ ] Turut mengundang
- [ ] Dress code
- [ ] Protokol & info parkir
- [ ] Video (YouTube/Drive)

### P2 — tambahan

- [ ] Nomor meja / kategori tamu
- [ ] Simpan kalender (`.ics`)
- [ ] Lightbox galeri
- [ ] Tombol bagikan
- [ ] Mode tanpa tamu (undangan umum, form dikunci)

## 3. Skema data siap copy

Nama field disamakan dengan kontrak `UndanganProps` (`lib/undangan-props.ts`) agar mudah
dipetakan ke server.

```js
window.UNDANGAN = {
  acara: {
    nama1: '',                    // panggilan mempelai 1
    nama2: '',
    tagline: 'The Wedding of',
    quote_teks: '',
    quote_sumber: '',
    mempelai1: { nama: '', ortu: '', ig: '' },
    mempelai2: { nama: '', ortu: '', ig: '' },
    dresscode: '',
    maps_url: '',
    live_url: '',
    video_url: '',
    protokol: '',
    parkir: '',
    turut: [],
    quote_penutup: '',
    musik_label: '',
    musik_path: '',               // atau null bila tanpa musik
    foto_sampul: '',
    foto_mempelai1: '',
    foto_mempelai2: '',
    rekening: { bank: '', nomor: '', atasNama: '' }, // null bila tidak ada
    kado_alamat: '',
    qris_path: '',
    batas_rsvp: null              // ISO date, mis. '2026-12-15T23:59:00+07:00'
  },
  sesi: [
    { id: '1', nama: 'Akad Nikah', mulai: '2026-12-20T08:00:00+07:00', zona: 'Asia/Jakarta', lokasi: '' }
  ],
  kisah: [{ tahun: '', judul: '', teks: '' }],
  galeri: [''],
  galeri_keterangan: [''],
  tamu: { nama: '', kategori: '', kuota: 2, nomor_meja: '', qr_url: null }, // null = undangan umum
  // rsvp: { '1': { status: 'hadir', jumlah: 2 } }
};
```

## 4. Checklist teknis

- [ ] Satu berkas HTML mandiri (CSS/JS/ilustrasi inline), tanpa CDN/font eksternal
- [ ] Mobile-first, nyaman di 360px; tap target minimal 44px
- [ ] Personalisasi `?to=Nama` mengisi sampul + form
- [ ] Tanpa tamu: form RSVP dikunci dengan penjelasan
- [ ] `prefers-reduced-motion` dihormati
- [ ] Gambar `loading="lazy"` + `alt`
- [ ] Form punya label, pesan status, dan tidak memuat ulang halaman
- [ ] Tombol salin rekening punya fallback bila clipboard diblokir
- [ ] Musik baru berbunyi setelah interaksi pengguna
- [ ] Bisa dibuka offline (kecuali video/embed)

## 5. Setelah template mandiri jadi

1. Taruh di `public/<kode>/index.html` + `marketing/sumber-template/<kode>/`. Zip dibuat ulang dari folder itu bila perlu dan tidak di-commit (`*.zip` di-ignore).
2. Tambahkan redirect `/<kode>` → `/<kode>/index.html` di `next.config.ts`.
3. Bila akan dijual/dipakai tamu: port ke `app/u/_template/<kode>.tsx`, daftarkan di
   `app/u/_template/daftar.ts`, lalu tambah baris tabel `templates` lewat migrasi baru.
