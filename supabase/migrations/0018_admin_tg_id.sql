-- 0018: admin dashboard boleh punya ID Telegram untuk menerima notifikasi.
-- ADMIN_TG_ID di env tetap dipakai sebagai admin utama; kolom ini menambah penerima.

alter table admin_users add column if not exists tg_id bigint unique;
create index if not exists admin_users_tg_idx on admin_users (tg_id) where tg_id is not null;
