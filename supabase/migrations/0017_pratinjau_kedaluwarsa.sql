-- 0017: tautan pratinjau punya umur 14 hari.
-- Token lama dianggap dibuat saat migrasi ini jalan supaya tautan yang beredar
-- (kalau ada) masih sempat dipakai sampai kedaluwarsa.

alter table projects add column if not exists pratinjau_token_dibuat timestamptz;
update projects set pratinjau_token_dibuat = now()
 where pratinjau_token is not null and pratinjau_token_dibuat is null;
