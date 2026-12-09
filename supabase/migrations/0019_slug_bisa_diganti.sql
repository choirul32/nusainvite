-- 0019: alamat publik (slug) boleh diganti kapan saja, tanpa mematikan tautan lama.
--
-- Sebelumnya slug hanya lahir otomatis dari nama pasangan dan dibekukan setelah terbit,
-- sehingga salah ketik tidak bisa diperbaiki. Sekarang admin bisa mengubahnya; slug lama
-- disimpan di slug_alias dan dialihkan ke slug terbaru proyek yang sama.
--
-- Alias menyimpan project_id, bukan slug tujuan, supaya rantai perubahan (A -> B -> C)
-- otomatis mengarah ke alamat terkini tanpa perlu memperbarui baris lama.

alter table projects add column if not exists slug_manual boolean not null default false;

create table if not exists slug_alias (
  slug         text primary key,
  project_id   bigint not null references projects(id) on delete cascade,
  dibuat_pada  timestamptz not null default now()
);
create index if not exists slug_alias_project_idx on slug_alias (project_id);

-- Deny-by-default: alias hanya dibaca lewat service role di server.
alter table slug_alias enable row level security;

-- Slug manual tidak boleh ditimpa oleh regenerasi otomatis saat nama pasangan disimpan.
update projects set slug_manual = true
 where slug is not null and published_at is not null;
