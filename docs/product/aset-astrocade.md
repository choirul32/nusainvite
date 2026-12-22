# Aset ilustrasi Astrocade untuk demo template

Keputusan user 2026-12-22: ganti ilustrasi SVG/CSS buatan tangan di demo `public/<kode>/` dengan
WebP hasil Astrocade `generate_image`. Gaya **mengikuti tiap template** (palet `:root` masing-masing),
**2 kandidat per aset**, user memilih dari contact sheet, lalu dipasang dan dikompres (≤ 200 KB, ±2x ukuran tampil).

Alur per aset: generate a/b → unduh ke `marketing/sumber-template/<kode>/kandidat/` (tidak di-commit) →
pilih → kompres ke `public/<kode>/gambar/<nama>.webp` → pasang dengan hook animasi yang sama → uji headless
(Pixel 7, iPhone SE) → commit. Nama berkas baru `.webp`; jangan menimpa `gambar/*.svg` yang dipakai template lain.

## Gelombang

| Template | Aset yang diganti | Tetap SVG/CSS (alasan) | Status |
| --- | --- | --- | --- |
| `pagelaran-wayang` | gunungan siluet (dipakai `#gerbang`, `#gk`/`#gt`, penutup), pendopo `#pdp`, payung `#pyg`, badan blencong | tokoh `#rp`/`#rw` (lengan di-rig `lengan()`/`gapit()`), lentera `#lentera` (koordinat 800×500, sesuaikan ke pendopo baru), kober `#kb` | **selesai 2026-12-22**: gunungan-b, pendopo-b, payung-a, blencong-a di `gambar/` (±400 KB) |
| `peta-petualangan` | latar `#peta-dekor` (340×220), peti `#peti` tertutup + terbuka (crossfade), token `#bidak` (`<image>` di SVG), avatar nadya/arka 1:1, 4 bab kisah 16:10 (subjek di tengah) | jalur `#jalur-gerbang`, titik `[data-titik]`, ikon quest, koin, QR, sinar peti | **selesai 2026-12-22**: dekor-a, peti set a, bidak-a, nadya-b, arka-b, bab 1a/2b/3b/4a (bab4 dipotong bingkainya); slot relik ikut memakai bab baru, judulnya disesuaikan (±670 KB) |
| `diorama-kertas` | 6 berkas `gambar/` (nadya, arka 1:1; kampus, sampul, keluarga, gerbang 4:3) gaya kertas potong; opsional 4 lapis bukit `#kepala .pl` | lorong 30 lapis (string SVG di `tambah`, butuh overscan dan lubang pintu sejajar `.isi`), amplop `#btn-amplop`, `svg.tepi` | **selesai 2026-12-22**: nadya-b, arka-b (medali kelopak), sampul-a (1:1), kampus-b, keluarga-a, gerbang-a; SVG lama dihapus karena tidak dipakai template lain (±434 KB). Lapis bukit `#kepala .pl` belum diganti |
| `rapor-cinta` | potret `anak-p/l`, `dewasa-p/l` (4:5, **komposisi identik** untuk slider clip-path), 6 adegan 1:1 krayon, 5 stiker transparan (nama jenis tetap, tersimpan di localStorage) | stiker `st-seratus` (teks "100"), lambang sampul, papan tulis, stempel | **selesai 2026-12-22**: potret set b (anak dibuat dengan potret dewasa sebagai referensi, jadi komposisinya sejajar), adegan sekolah-b, layang-b, sepeda-b, kantin-a, wisuda-b, cincin-a (600², q72), stiker bintang-a, hati-b, senyum-a, pensil-a, pesawat-a (160 px); bingkai tebak jadi 4:5 (±744 KB) |
| `galeri-seni` | tirai `.tirai-kiri/.tirai-kanan`, segel emas `capEmas()`, latar sertifikat (1200×850) | karya (memang foto), lampu, bingkai, QR/QRIS, bingkai selfie (jendela harus presisi) | prioritas rendah |

Catatan: untuk `<img>` yang diberi atribut `width`/`height` lalu diatur `aspect-ratio`, tambahkan `height: auto`.
Tanpa itu, atribut `height` mengalahkan rasio dan gambar jadi memanjang (terjadi di bingkai tebak `rapor-cinta`).
