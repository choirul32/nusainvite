-- 0010: alur calon klien di bot (docs/product/bot-closing.md, Tahap A).
-- demo_url: link undangan contoh per template. poin: isi paket, satu poin per baris.
-- gambar_url boleh berisi URL atau file_id Telegram (sendPhoto menerima keduanya).
alter table templates add column if not exists demo_url text;
alter table templates add column if not exists poin text;

update templates set poin = concat_ws(E'\n',
  'Tampilan boarding pass elegan, dibuka langsung dari HP',
  'Tamu konfirmasi hadir cukup sekali ketuk',
  'Tiap tamu dapat QR pribadi, cukup scan di pintu masuk',
  'Kamu bisa pantau siapa yang sudah konfirmasi dan datang',
  'Semua dikerjakan admin, kamu cukup kirim data')
where kode = 'boarding-pass' and poin is null;

-- Pengaturan sederhana yang diubah admin lewat bot (mis. /setbayar): kunci -> nilai.
create table if not exists pengaturan (
  kunci       text primary key,
  nilai       text not null,
  diubah_pada timestamptz not null default now()
);
alter table pengaturan enable row level security;
