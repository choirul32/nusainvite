# Rencana pengujian

## Lapisan
1. **Unit (node:test + PGlite)** — SQL migrasi dijalankan sungguhan. 56 tes: auth/sesi, RSVP, check-in, scope, acara, sesi, pesanan, bot, CSV, rate limit, Telegram retry.
2. **Integrasi HTTP** — `npm run dev` lalu curl alur tamu → RSVP → QR → check-in.
3. **Manual di HP** — uji tap tombol Mini App, kamera scan, jaringan 3G lambat.
4. **UAT pemilik acara** — satu acara nyata dengan 10 tamu.

## Kasus wajib sebelum rilis
- [ ] Tamu membuka tautan di HP, RSVP hadir 2 orang, QR muncul.
- [ ] Check-in QR pertama sukses, kedua ditolak "sudah check-in".
- [ ] RSVP melebihi kuota ditolak dengan pesan jelas.
- [ ] RSVP setelah batas waktu ditolak.
- [ ] Petugas tidak bisa mengubah acara/terbit.
- [ ] Undangan yang belum dibayar tidak bisa dibuka tamu.
- [ ] Impor CSV 100 baris, 3 baris rusak dilaporkan.
- [ ] Ekspor CSV bisa dibuka di Excel.
- [ ] Jaringan lambat (throttle 3G): halaman tamu tetap tampil <5 detik.

## Uji jaringan buruk
Chrome DevTools → Network → Slow 3G; ukur Largest Contentful Paint halaman `/u/<token>`. Target <2,5 detik pada 4G, <5 detik pada 3G. Tidak ada permintaan yang menggantung lebih dari 8 detik (timeout bot).
