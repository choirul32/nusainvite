# Threat model singkat (Nusainvite)

| Aset | Ancaman | Dampak | Mitigasi |
| --- | --- | --- | --- |
| Token undangan tamu | Token ditebak/dibagikan | Orang lain melihat nama tamu & RSVP | 32 byte acak (base64url), tidak berurutan, tidak diindeks; token bisa dihapus (soft delete) |
| QR check-in | QR difoto dan dipakai orang lain | Check-in ganda | QR token terpisah dari token link; check-in idempoten per tamu per sesi; petugas melihat nama |
| Dashboard pemilik | Penyerang mengaku petugas | Ubah data acara / terbitkan | Identitas dari `initData` Telegram bertanda tangan; peran dicek di server setiap request |
| Data tamu di database | Akses anon lewat PostgREST | Kebocoran daftar tamu | RLS aktif, tanpa policy longgar; hanya koneksi server (service role) yang membaca |
| Webhook bot | Pihak lain mengirim update palsu | Pesan/aksi atas nama bot | Header `x-telegram-bot-api-secret-token` wajib; tolak selain POST |
| Pembayaran manual | Bukti transfer palsu | Kerugian Rp49.000 | Verifikasi manusia (`/lunas`) + audit log; harga dan status di tabel terpisah |
| Akun admin | ID admin bocor | Membuka akses semua pesanan | `ADMIN_TG_ID` hanya di env server, perintah admin menolak ID lain |
| Basis data | Kredensial bocor | Akses penuh | Kredensial hanya di env (tidak di repo), password direset bila pernah terekspos |

Batas kepercayaan: browser/Telegram tidak dipercaya; semua keputusan peran, kuota, status bayar, dan idempotensi diambil di server.
