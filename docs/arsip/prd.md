> **Dokumen arsip.** Disimpan untuk jejak keputusan; isinya sudah digantikan.
> Yang berlaku sekarang: `docs/product/keputusan-v2.md` (produk),
> `docs/engineering/rencana-v3.md` (urutan kerja), `checklist.md` (kesiapan).

# PRD: Undangan Boarding Pass via Telegram

Draft, 2 Desember 2026 · sumber: `PRD Undangan Boarding Pass via Telegram.pdf`

## Ringkasan

Versi pertama adalah undangan web berkonsep Boarding Pass yang dikelola lewat bot Telegram dan dashboard Telegram Mini App. Contoh awalnya acara pernikahan. **Tujuan:** pemilik acara bisa menerbitkan undangan, memantau RSVP, dan mencatat kehadiran tanpa aplikasi tambahan.

| Pengguna | Kebutuhan | Akses |
| --- | --- | --- |
| Pemilik acara | Mengisi acara, mengelola tamu, melihat rekap | Bot dan Mini App |
| Petugas | Memindai QR di hari H | Mini App, hanya check-in |
| Tamu | Melihat undangan, RSVP, menyimpan boarding pass | Link web pribadi |

## Ruang lingkup dan alur

**Masuk MVP:** satu konsep (Boarding Pass), satu template, bot, Mini App, RSVP per sesi acara, QR, check-in, unggah foto. **Ditunda:** engine lain, galeri template, editor visual, ucapan, analytics lanjutan, pembayaran, custom domain.

1. Pemilik membuat acara lewat /buat.
2. Pemilik menambah tamu satu per satu atau lewat CSV.
3. Pemilik melihat pratinjau, lalu menerbitkan.
4. Pemilik membagikan link pribadi ke tiap tamu.
5. Tamu menggeser untuk RSVP dan menerima boarding pass ber-QR.
6. Petugas memindai QR, dan kehadiran langsung tercatat.

## Kebutuhan fungsional

| ID | Fitur | Kriteria diterima |
| --- | --- | --- |
| F1 | Buat dan edit acara (/buat) | Nama, pasangan, sesi, lokasi, foto tersimpan sebagai draft |
| F2 | Kelola tamu (/tamu) | Tambah manual atau CSV; baris bermasalah dilaporkan; link unik per tamu |
| F3 | Pratinjau dan terbit (/preview, /terbit) | Tamu hanya melihat versi terbit |
| F4 | Halaman undangan | Nama tamu muncul; ada tombol alternatif selain geser |
| F5 | RSVP | Hadir atau tidak, jumlah orang sesuai kuota, bisa diubah sampai batas waktu |
| F6 | Boarding pass | QR dibuat setelah RSVP hadir |
| F7 | Notifikasi dan rekap (/rekap) | RSVP baru masuk ke chat pemilik |
| F8 | Check-in (/checkin) | Scan ganda ditolak dengan waktu scan pertama; ada pencarian nama manual |
| F9 | Dashboard Mini App | Layar Ringkasan, Tamu, Check-in, Acara |
| F10 | Peran | Hanya ID Telegram terdaftar; petugas tidak bisa mengubah data |

## Data, teknis, dan keamanan

Teknologinya Next.js (halaman tamu, Mini App, webhook bot) dan Supabase (database dan file).

| Tabel | Isi utama |
| --- | --- |
| projects | Pemilik, draft_config, published_config, schema_version |
| event_sessions | Nama sesi, waktu, zona waktu, lokasi |
| members | ID Telegram dan peran |
| guests | Nama, kategori, kuota, token link |
| rsvp | Tamu, sesi, status, jumlah orang |
| checkins | Tamu, sesi, waktu, petugas; unik per tamu per sesi |

Data Mini App dari Telegram diverifikasi di server. Token link dan QR acak dan berbeda; QR tidak memuat data pribadi. Row Level Security aktif, dan RSVP dibatasi dari spam. Ada pemberitahuan privasi dan fitur hapus data tamu (UU 27/2022). Halaman tamu ditargetkan di bawah 3 MB.

## Rilis, metrik, dan risiko

1. Halaman undangan dengan data contoh.
2. Database dan RSVP.
3. Bot dan Mini App.
4. QR dan check-in.
5. Uji coba di satu acara sungguhan.

| Metrik uji coba (target usulan) | Target |
| --- | --- |
| Tamu yang membuka link lalu mengisi RSVP | minimal 60% |
| Waktu dari scan sampai hasil | di bawah 3 detik |
| Check-in ganda yang lolos | 0 |

| Risiko | Mitigasi |
| --- | --- |
| Internet di lokasi buruk | Siapkan daftar tamu cadangan untuk dicatat manual |
| Paket gratis dibatasi atau dijeda | Pakai paket berbayar untuk acara pelanggan; Vercel Hobby hanya non-komersial |
| Link diteruskan ke orang lain | Kuota per tamu dan satu kali check-in |

**Keputusan 2 Des 2026:** nama **Nusainvite**, domain **www.nusainvite.web.id**, harga perkenalan **Rp49.000** per acara, hosting **Vercel**. Tanggal rilis dan acara pilot belum diputuskan.
