-- 0009: mode uji /modeklien. Admin dengan satu akun Telegram bisa berperan sebagai klien.
-- Disimpan di database (bukan memori) karena webhook serverless tidak berbagi memori.
-- Hanya dibaca/ditulis bot kalau env ALLOW_TEST_MODE=1.
create table if not exists mode_uji (
  tg_id      bigint primary key,
  sejak      timestamptz not null default now()
);
alter table mode_uji enable row level security;
