# Seri pesta (4 tema, dikerjakan satu per satu)

Permintaan user 2026-12-24 setelah seri taman tayang: "lebih rame lagi". Keputusan dari grill:

- Rame = **banyak yang bergerak, banyak permainan, banyak tokoh dan hewan** (bukan sekadar warna).
- Urutan: **Pasar Malam Bunga** dulu dan dibuat semaksimal mungkin. Menyusul: Karnaval Bunga (poster cetak), Taman Bawah Laut (kertas
  berlapis), Festival Balon Udara (cat air pagi). Gaya gambar berbeda di tiap tema.
- Permainan memberi hadiah di layar saja. Tidak ada skor tersimpan, tidak ada tabel baru.
- **Info penting selalu terlihat tanpa main**: tanggal, tempat, RSVP, dan rekening langsung terbaca.
- Muatan awal tetap ≤ 1,5 MB; tokoh dan wahana lain dimuat sambil digulir.

## `pasar-malam` (template 28, migrasi 0049, urutan 26, kelompok "Seru")

Gaya: lukisan malam bergaris tinta halus, langit nila ke ungu, cahaya lampu bohlam hangat, bunga di setiap wahana (mawar, dahlia, krisan,
seruni). Beda dari `taman-wijayakusuma` yang sunyi: ini malam yang penuh lampu, warna merah, kuning, dan toska.

| Bagian | Wahana | Yang terjadi atau dimainkan |
| --- | --- | --- |
| Pembuka | Gardu lampu di gerbang | Tuas ditarik turun; ribuan lampu menyala berurutan dari gerbang ke langit, bunga ikut mekar, musik mulai |
| Sampul | Pelataran | Mempelai di depan bianglala yang berputar; orang lewat, balon, komidi putar. Ketuk langit = kembang api |
| Kutipan | Layar tancap | Cahaya proyektor, ngengat dan debu cahaya |
| Mempelai | Komidi putar | Potret di bingkai lampu; kuda kayu naik turun, diketuk meringkik dan berputar cepat |
| Hitung mundur | Papan lampu | Angka dari bohlam yang menyala dan padam |
| Acara | Loket | Tiap sesi selembar tiket besar, langsung terbaca |
| Kisah | Kereta mini | Tiap momen satu gerbong; kereta maju mengikuti guliran |
| Galeri | Bianglala | Tiap kabin satu foto; roda diputar jari dan terus melaju, kabin tetap tegak; ketuk = besar |
| Permainan | Lempar gelang | Gelang dijentik ke botol bunga; masuk = memilih boneka, kembang api. Selalu bisa menang dalam ±5 lemparan |
| RSVP | Papan nama lampu | Nama tamu menyala dari bohlam di atas gerbang wahana, lampu tepinya berkejaran |
| Ucapan | Pancing bebek | Tiap doa seekor bebek yang mengapung melingkar; kail diturunkan atau bebek diketuk, doanya terbaca |
| Kado | Mesin capit | Capit digerakkan kiri kanan dan menjatuhkan bunga; rekening tetap terlihat di bawahnya |
| Penutup | Malam puncak | Kembang api bersusun; tiap ketukan meluncurkan satu |

Tokoh yang bereaksi saat diketuk (minimal 6): penjual gulali, pesulap yang mengeluarkan bunga, pemain trompet, anak membawa balon, kucing di
atas loket, burung hantu. Tanpa topeng monyet atau pertunjukan hewan.

Teknik yang dipakai ulang: `adat/` (pembuka, RSVP, ucapan, kado), `taman/` (susunan, ketuk, potret), `kunang.ts` untuk nama dari titik
cahaya, `mesin-hampar.ts` untuk petak bunga. Baru: satu mesin lampu di kanvas (ribuan titik, digambar sekali lalu hanya yang berubah), kembang
api kanvas, roda bianglala dengan kelembaman, fisika gelang sederhana.

Batas: paling banyak dua kanvas bergerak bersamaan; tokoh = 2 sampai 3 bingkai gambar, bukan video; CSS dan JS lewat `pulau.ts`; kontras teks
di latar malam ≥ 4,5. Lihat "Catatan teknis" di `seri-taman.md`.

### Task

- [x] P1 gambar (±22): latar, gerbang, bianglala + kabin, komidi + kuda, loket, kereta, gelang + botol + 4 boneka, bebek, mesin capit,
      6 tokoh, hamparan, delapan bunga lepas, mempelai demo
- [x] P2 mesin lampu, kembang api, roda; pembuka dan sampul
- [x] P3 mempelai, hitung mundur, acara, kisah
- [x] P4 galeri bianglala dan lempar gelang
- [x] P5 RSVP, ucapan pancing bebek, kado mesin capit, penutup
- [x] P6 periksa 320 sampai 1920 px, tanpa foto, nama panjang, undangan umum, reduced-motion, axe, kontras, 4G lambat, CPU 4x
- [x] P7 daftarkan, tes, video, laporan. Di-merge ke `main` 2026-12-24. Sudah tayang. Tiga tema sisa ditunda sampai `seri-laris.md` selesai

Alat siap pakai: `marketing/sumber-template/seri-taman/kandidat/alat/` (`mulai.sh`, `periksa.sh`, `selesai.sh`, `muat.mjs`, `axe.mjs`,
`kontras.mjs`, `sebab.mjs`, `video.mjs`); salin ke folder sementara dulu. Tulis banyak berkas lewat satu paket + `bongkar.py`, karena perintah
panjang ditolak Windows. Prompt dan gambar acuan wajah: `kandidat/susun_prompt.py`.

### Catatan teknis

- `lampu.ts` menggambar tiap bohlam sekali saat gilirannya, lalu diam; kerlip dan lampu kejar (`kejar.tsx`, dua SVG garis putus) lewat CSS.
- Kembang api dipudarkan tiap ±33 ms. Pudar tipis per bingkai tertahan pembulatan 8 bit dan meninggalkan bekas garis.
- `kereta.tsx` lengket di layar dan maju mengikuti guliran; bila papan kisah tidak muat, layar pendek, atau gerak dikurangi, gerbongnya berbaris.
- Selama pembuka `main` disembunyikan (`display: none`), kalau tidak gambar `loading="lazy"` di bawahnya ikut terunduh (±400 KB).
- Diuji headless di build produksi: 320 sampai 1920 px, mendatar, tanpa foto, undangan umum, nama panjang, tiga sesi, 23 doa, reduced-motion.
  axe 0 pelanggaran. Muatan awal 1.509 KB; 4G lambat + CPU 4x: tampil 1,6 dtk, siap ditekan 7,3 dtk; gulir CPU 4x hampir tanpa bingkai lambat.
- Sisa: HP Android dan iPhone sungguhan (tarik tuas, jentik gelang, suara, panas), RSVP dan doa bertoken ke Supabase.
- Alat, prompt hasil olah, dan video: `marketing/sumber-template/pasar-malam/kandidat/` (lokal). `alat/alur-pasar-malam.mjs` memainkan semua wahana.
