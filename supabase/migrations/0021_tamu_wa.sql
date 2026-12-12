-- 0021: kirim undangan lewat WhatsApp per tamu (dashboard T3).
--
-- hp                  : nomor WhatsApp tamu (opsional). Kosong = admin memilih kontak sendiri di WA.
-- wa_dikirim_pada     : kapan admin menekan tombol WhatsApp undangan (tanda ✓ terkirim).
-- wa_diingatkan_pada  : kapan admin menekan tombol pengingat RSVP.
-- projects.pesan_wa / pesan_pengingat : template pesan per acara; null = pakai teks bawaan.
-- Baris tamu dihapus utuh oleh retensi (lib/retensi.ts), jadi nomor HP ikut terhapus.

alter table guests
  add column if not exists hp text not null default '' check (length(hp) <= 20),
  add column if not exists wa_dikirim_pada timestamptz,
  add column if not exists wa_diingatkan_pada timestamptz;

alter table projects
  add column if not exists pesan_wa text check (length(pesan_wa) <= 2000),
  add column if not exists pesan_pengingat text check (length(pesan_pengingat) <= 2000);
