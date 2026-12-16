# Bot Telegram: alur calon klien yang mudah dimengerti & mudah closing

Hasil grill UX 6 Des 2026. Sumber calon klien: IG/TikTok dan tamu yang melihat undangan.
Hambatan utama: belum lihat contoh, bingung perintah "/", paket/harga kurang jelas.
Prinsip: bot memandu sampai closing, admin jadi cadangan. Bayar tetap transfer/QRIS manual + foto bukti.

## Keadaan sebelum (temuan)
- Teks bebas & foto tanpa pesanan dari calon klien tidak dibalas (`lib/bot/index.ts` cabang "bukan perintah").
- Tidak ada contoh undangan; `templates.gambar_url` tidak pernah dikirim.
- Calon klien tidak punya jalan menghubungi admin.
- Pesanan aktif mengunci; tidak bisa batal/ganti sendiri. `/tolak` tanpa alasan.
- Pasca lunas: semua data diminta dalam satu pesan, tanpa contoh. Jargon ("QR check-in", "menunggu verifikasi").

## Keputusan
| # | Topik | Keputusan |
|---|---|---|
| 1 | Sambutan `/start` | Hook 1–2 kalimat + link demo + 3 tombol: 👀 Lihat contoh · 💰 Paket & harga · 💬 Tanya admin. `start=dari_undangan` → sapaan khusus. |
| 2 | Demo | Acara demo nyata per template (data fiktif), link tamunya di kolom baru `templates.demo_url`. |
| 3 | Paket | Satu kartu per template: foto, nama, harga, 3–5 poin isi (bahasa awam), tombol Lihat contoh / Pilih ini. |
| 4 | Pilih paket | Ringkasan (paket, harga, yang didapat, perkiraan waktu) + Ya, pesan / Kembali. |
| 5 | Bayar | Foto QRIS + rekening mudah disalin, diatur admin lewat `/setbayar` (simpan file_id + teks di DB). Tombol "Saya sudah transfer" → minta foto bukti. Batas bayar 24 jam. |
| 6 | Batal/ganti | Klien bisa Ganti paket / Batalkan selama belum kirim bukti. |
| 7 | Tolak | Admin wajib pilih alasan cepat (nominal kurang / bukti tak terbaca / dana belum masuk); klien dapat alasan + tombol Kirim ulang bukti. |
| 8 | Teks bebas | Diteruskan ke admin (relay yang ada) + balasan otomatis bertombol. |
| 9 | Pengingat | 1× pengingat di jam ke-6; batal otomatis jam ke-24. Cron eksternal gratis (cron-job.org) tiap jam → endpoint bertoken (Vercel Hobby cron hanya 1×/hari). |
| 10 | Bahasa | Santai sopan "kamu", tanpa jargon: "tamu cukup scan di pintu masuk", "bukti sedang dicek admin", "nomor pesanan". |
| 11 | Janji waktu | "Bukti dicek maks. 1×24 jam (biasanya < 1 jam pukul 08.00–21.00)"; "Undangan siap 1–2 hari setelah data lengkap". |
| 12 | Funnel | Catat start → lihat contoh → pesan → kirim bukti → lunas + sumber (parameter start), tampil di rekap harian admin. |
| 13 | Footer undangan | "Buat undangan seperti ini →" ke `t.me/<bot>?start=dari_undangan`. |
| 14 | Pasca lunas | Pertanyaan bertahap bertombol: mempelai → tanggal & jam → lokasi → foto → daftar tamu, progres "2/5" + contoh. |

## Tahapan
- **Tahap A — closing:** 1, 2, 3, 4, 5 (tanpa batas waktu otomatis), 6, 7, 8, 10, 11.
- **Tahap B — dorongan & ukur:** 5 (batas 24 jam), 9, 12, 13.
- **Tahap C — pasca lunas:** 14.

## Disiapkan admin (non-kode)
- Satu acara demo per template, lalu isi `demo_url`.
- Foto QRIS + teks rekening → `/setbayar`.
- 3–5 poin isi tiap paket.
- Akun cron-job.org (Tahap B).

## Status
- [x] Tahap A (6 Des 2026): `lib/jualan.ts` (teks & tombol), migrasi `0010_bot_closing.sql`
  (`templates.demo_url`, `templates.poin`, tabel `pengaturan`). Perintah baru calon klien:
  `/contoh`, `/tanya`, `/pilih`, `/sudahtransfer`, `/batal`. Admin: `/setbayar` (teks; foto + caption = QRIS),
  `/setpaket` (demo, poin; foto + caption `/setpaket <kode>` = foto paket). Tolak di kartu → pilih alasan
  (bukti ditolak, pesanan kembali menunggu bayar) atau batalkan pesanan.
- [ ] Tahap B
- [ ] Tahap C
