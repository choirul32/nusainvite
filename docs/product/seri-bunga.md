# Seri bunga (5 tema, dikerjakan setelah `seri-abstrak.md`)

Permintaan user 2026-12-25: "buatkan 5 template lagi terserahmu, banyak ornament bunga". Konsep di bawah pilihan agen. Bunganya hadir sebagai
**ornamen buatan tangan** (cetakan, batik, spesimen, lukisan, tenunan), supaya beda dari seri taman yang berupa taman hidup.

## Aturan seri

- Ornamen bunga padat di tiap bagian, dengan jenis dan susunan bunga yang **berbeda** antar bagian. Bidang teks tetap polos, kontras ≥ 4,5.
- Arahan lama tetap berlaku: kurangi bentuk melingkar. Tidak ada karangan bunga bundar, bingkai oval, atau mandala; bingkai bersudut dan
  sulur panjang, rumpun tidak simetris.
- Tiap tema satu teknik gambar dan satu gestur pembuka yang belum pernah dipakai. Tidak meniru karya atau motif milik pihak tertentu.
- Aturan `seri-laris.md` berlaku: info penting terbaca tanpa bermain, muatan awal ≤ 1,5 MB, gambar ≤ 200 KB, satu branch per tema. Merge,
  push, dan deploy menunggu izin user.

## 1. `dinding-bunga` (Dinding Bunga, template 39)

Konsep: dinding berlapis kertas bermotif bunga; tamu mengelupas ujungnya, dan di balik tiap lapis ada motif lain, sampai kalian terlihat.
Gaya: cetak balok kayu botani, tinta sedikit meleset, hijau zaitun, merah mawar tua, nila, oker. Tiap bagian satu kertas dinding berbeda.
Permainan: tamu mencetak motifnya sendiri dengan balok kayu. RSVP = nama tamu tercetak; ucapan = potongan kertas di dinding contoh.

## 2. `batik-buketan` (Batik Buketan, template 40)

Konsep: kain bergambar malam dicelup tamu; warna naik dari bawah dan buket pesisir mekar satu warna demi satu warna.
Gaya: buket, burung, kupu-kupu, dan isen halus ala batik pesisir; merah muda, toska, kuning gading, biru muda. Pastel dan cerah.
Beda dari `jawa` (cap batik sogan dan prosesi). RSVP = nama tamu dicanting lalu dicelup; ucapan = isen yang memenuhi satu kain bersama.

## 3. `herbarium` (Herbarium, template 41)

Konsep: tamu memutar sekrup alat pengepres, lembarannya terbuka, dan bunga kering tipis tembus cahaya tersusun menjadi nama kalian.
Gaya: kertas arsip krem, bunga pres sungguhan, label tulisan tangan, benang jahit, cahaya dari belakang. Paling lembut di seri ini.
Tiap bagian satu lembar spesimen. RSVP = label koleksi bernama tamu; ucapan = bunga yang diselipkan ke halaman; permainan = menyusun buket pres.

## 4. `lukisan-lama` (Lukisan Lama, template 42)

Konsep: lukisan bunga yang kusam; tamu membersihkan pernis tuanya dengan kapas sampai warnanya menyala, lalu kalian muncul di antaranya.
Gaya: alam benda gelap dengan bunga melimpah, cahaya samping dramatis, retak halus cat minyak, bingkai kayu bersepuh bersudut.
Beda dari `galeri-seni` (senter di museum). Bunganya hidup pelan: kelopak jatuh, embun, kupu-kupu. RSVP = plakat; ucapan = kelopak bertulis.

## 5. `permadani-bunga` (Permadani Bunga, template 43)

Konsep: tamu menarik benang; permadani seribu bunga menenun dirinya baris demi baris sampai kelinci, rusa, burung, dan kalian muncul.
Gaya: tenunan wol rapat, merah tua, biru malam, hijau lumut, ratusan bunga kecil yang semuanya berbeda. Paling padat di seri ini.
Hewan tenun bereaksi saat diketuk. RSVP = nama tamu ditenun; ucapan = tiap doa satu bunga baru; permainan = menenun pola sendiri.

## Task

Nomor migrasi 0060 sampai 0064, urutan 37 sampai 41. Langkah kerja dan daftar periksa mengikuti P1 sampai P7 di `seri-pesta.md`.

- [x] F1 `dinding-bunga`
- [x] F2 `batik-buketan`
- [x] F3 `herbarium`
- [x] F4 `lukisan-lama`
- [x] F5 `permadani-bunga`

Seri selesai 2026-12-25. Berikutnya: uji di HP Android dan iPhone sungguhan. `ukir-jati` dan kelima tema bunga di-merge ke `main` 2026-12-25 atas izin user.

### Catatan `dinding-bunga`

- `sobek.ts` menghitung sobekan (benih sama = hasil sama). Pembuka, sampul, dan bingkai foto memakainya, jadi sisa kertasnya tidak bergeser.
  `kupas.ts` mengelupas lembarnya di WebGL; tanpa WebGL lapisannya berganti satu per satu.
- Ubin motif dijahit mulus oleh `alat/ubin.py`. `alat/mekar_db.py` memotong bunga dari ubin itu; `mekar.tsx` menaruhnya tepat di atas cetakan
  yang sama lalu mengangkatnya. `motif.ts` dibuat `alat/proses_db.py`, jangan disunting tangan.
- Kertas tiap bagian baru diunduh saat hampir terlihat (`data-dekat`). Muatan awal 961 KB.
- Jadwal pembuka ada di `PENUH`/`SINGKAT` (`pintu.tsx`), `--t-hadir` (`dasar.css`), dan `sampul.css`; ubah semuanya.
- Sisa: HP sungguhan (tarik kertas, beban GPU, suara), RSVP dan doa bertoken ke Supabase.

### Catatan `batik-buketan`

- Garis malam (`g-*`) diturunkan dari kain berwarnanya (`k-*`) oleh `alat/malam.py`, karena garis batik selalu lebih putih dari sekitarnya.
  Shader pembuka (`celupan.ts`) menghitungnya sendiri dan membagi warna menjadi tiga celupan; tanpa WebGL kain warnanya naik lurus.
- Warna yang meresap (`celup.ts`) hanya mengubah `transform`: topeng tepinya turun, isinya digeser balik. `--jari` dan `JARI` harus sama.
- Jadwal pembuka ada di `PENUH`/`SINGKAT` (`pintu.tsx`), `--t-hadir` (`dasar.css`), dan `sampul.css`; ubah semuanya.
- Peta bidang permainan (`colet.webp`) tanpa rugi, jangan dikompres ulang. Kembang tumpal sengaja serong supaya tidak terbaca salib.
- Sisa: HP sungguhan (tarik kain, beban GPU, suara), RSVP dan doa bertoken ke Supabase.

### Catatan `herbarium`

- Tiap lembar satu pindaian dengan dua keadaan: `n-*` (cahaya ruangan) dan `c-*` (tembus cahaya), diturunkan oleh `alat/cahaya.py`.
- `jendela.ts` menahan jendela miring di tengah layar: wadah bertopeng digeser, isinya digeser balik, hanya `transform`. Tanpa WebGL.
- `huruf.ts` menyebar bunga di dalam huruf (nama sampul dan angka). Di bawah 46 px bunganya mengapit nama supaya tetap terbaca.
- Jadwal lapisan pembuka ada di `sampul.css`; `--t-nama` (`dasar.css`) harus sama dengan `MULAI` di `nama-bunga.tsx`.
- Kelas `hb-klip` memberi ruang untuk klip; huruf bodi Buenard tidak punya angka sejajar, jadi jam dan rekening memakai Vidaloka.
- Sisa: HP sungguhan (putar mur, panas, suara), RSVP dan doa bertoken ke Supabase.

### Catatan `lukisan-lama`

- Bunga tiap lukisan (`p-*`) dilepas dari latarnya oleh `alat/proses_ll.py`, dan latarnya (`l-*`) dihitung ulang tanpa bunga. Karena itu
  bunganya bisa membesar keluar dari bingkai (`lukisan.tsx`, `useGulir`, hanya `transform`).
- Pembuka: `komposisi.ts` menggambar latar dan rumpun persis di letak awal `sampul.css` (`RANGKAI` di `aset.ts`), lalu kanvas diganti elemen
  biasa tanpa terlihat. Jadwal: `PENUH`/`SINGKAT` di `pintu.tsx` harus cocok dengan `--t-sibak` di `dasar.css`.
- `kusam.ts` membuat kotoran dan menghapusnya (lukisan kecil, permainan, pembuka tanpa WebGL). `pernis.ts` = versi WebGL untuk pembuka.
- Sisa: HP sungguhan (usap, beban GPU, suara), RSVP dan doa bertoken ke Supabase.

### Catatan `permadani-bunga`

- Semua gambar ditenun ulang oleh `alat/gobelin.py`: satu sel = satu benang pakan, warna wol dibatasi. `wol.ts` menggambar sel yang sama di
  kanvas untuk angka, nama tamu, dan pola buatan tamu.
- `laju.ts` menenun kain tiap bagian (hanya `transform`); `--tepi` di `dasar.css` dan `TEPI` harus sama.
- Latar sampul menyambung ke samping: ukurannya `auto max(100%, 700px)` di `sampul.css` dan harus sama dengan `ukuran()` di `alat-tenun.ts`.
- Jadwal pembuka ada di `PENUH`/`SINGKAT` (`pintu.tsx`), `--t-hadir` (`dasar.css`), dan pudarnya `.pb-alat` di `sampul.css`; ubah semuanya.
- Tanpa WebGL. Sisa: HP sungguhan (tarik teropong, suara, panas), RSVP dan doa bertoken ke Supabase.
