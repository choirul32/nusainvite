-- 0003_bot_updates.sql — idempotensi update Telegram (update ganda tidak diproses dua kali).
create table if not exists bot_updates (
  update_id  bigint primary key,
  diterima   timestamptz not null default now()
);
alter table bot_updates enable row level security;

create index if not exists idx_bot_updates_waktu on bot_updates(diterima);
