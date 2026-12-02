-- Preferensi notifikasi per acara (opsional, bawaan aktif semua).

alter table projects add column if not exists notif jsonb not null default '{}'::jsonb;
