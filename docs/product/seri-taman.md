# Seri taman bunga (5 template)

Permintaan user 2026-12-24: suka desain `taman-jepun`; buat 5 lagi yang lebih meriah bunganya dan lebih banyak interaksinya, bergaya
taman. Semua keputusan di Claude, lapor setelah semuanya selesai. Branch `feat/seri-taman` (di atas `feat/seri-adat`), satu commit per task.

## Yang diwarisi dari Taman Jepun

Lukisan flora berlapis dengan garis tinta halus, satu gestur yang membuka dunianya, dan bunga yang terus kembali di tiap bagian. Kode
bersama tetap `adat/` (pembuka, RSVP, ucapan, kado, hitung mundur); tambahan khusus taman di `taman/`.

| Kode | Taman dan jam | Gestur pembuka | Galeri | RSVP | Ucapan |
| --- | --- | --- | --- | --- | --- |
| `rumah-mawar` | rumah kaca mawar, pagi | siram dengan gembor, mawar merambat | kaca berembun diusap | nama di pot, mawarnya tumbuh | buket, tiap doa setangkai |
| `telaga-teratai` | telaga teratai, fajar | usap air, teratai membuka, koi mengikuti jari | foto mengapung di air | lentera teratai bernama tamu dihanyutkan | teratai mekar saat diketuk |
| `ladang-matahari` | ladang matahari dan kosmos, sore | tarik matahari naik, bunga menoleh | foto di tali jemuran bunga | papan kayu di ladang, bunga tumbuh | benih dandelion ditiup |
| `rimba-anggrek` | hutan anggrek dan air terjun, siang | sibak tirai daun tiga lapis | lorong bunga ke dalam hutan | kupu-kupu membawa papan nama | kupu-kupu hinggap dan membuka sayap |
| `taman-wijayakusuma` | taman malam, bulan penuh | kumpulkan kunang-kunang dengan jari | lampion bergambar | nama ditulis kunang-kunang | bunga malam menyala |

## Aturan seri

- Aturan `seri-adat.md` berlaku (pulau.ts, tombol cadangan, Lewati, reduced-motion, tanpa foto tetap bagus, ukuran).
- Tiap bagian isi punya hamparan bunga di tepinya, dan bunga itu menyibak saat disentuh atau dilewati jari.
- Mengetuk tempat kosong di bagian mana pun menumbuhkan bunga template itu. Sebelum penutup ada "kebun tamu": tamu menanam bunga sendiri.
- Gambar ≤ 200 KB per berkas, muatan awal ≤ 1,5 MB.

## Task

- [x] G1 gambar 5 taman (±55) dan olah aset
- [x] G2 kode bersama `taman/` (hamparan hidup, ketuk tumbuh, kebun tamu)
- [x] G3 `rumah-mawar` (migrasi 0044)
- [x] G4 `telaga-teratai` (migrasi 0045)
- [ ] G5 `ladang-matahari` (migrasi 0046)
- [ ] G6 `rimba-anggrek` (migrasi 0047)
- [ ] G7 `taman-wijayakusuma` (migrasi 0048)
- [ ] G8 pemeriksaan akhir, video, laporan
