-- 0001_init.sql — skema awal Undangan Boarding Pass
-- Semua akses aplikasi lewat service role di server. RLS aktif tanpa policy
-- untuk anon/authenticated = tolak semua akses langsung dari klien (deny by default).

create table if not exists projects (
  id                bigint generated always as identity primary key,
  owner_tg_id       bigint not null,
  draft_config      jsonb  not null default '{}'::jsonb,
  published_config  jsonb,
  schema_version    int    not null default 1,
  published_at      timestamptz,
  created_at        timestamptz not null default now()
);

create table if not exists event_sessions (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references projects(id) on delete cascade,
  nama        text not null,
  mulai       timestamptz not null,
  zona        text not null default 'Asia/Jakarta',
  lokasi      text not null default '',
  created_at  timestamptz not null default now()
);
create index if not exists idx_sesi_project on event_sessions(project_id, mulai);

create table if not exists members (
  id          bigint generated always as identity primary key,
  project_id  bigint not null references projects(id) on delete cascade,
  tg_id       bigint not null,
  nama        text not null default '',
  peran       text not null check (peran in ('pemilik','petugas')),
  created_at  timestamptz not null default now(),
  unique (project_id, tg_id)
);
create index if not exists idx_members_tg on members(tg_id);

create table if not exists guests (
  id           bigint generated always as identity primary key,
  project_id   bigint not null references projects(id) on delete cascade,
  nama         text not null check (length(trim(nama)) between 1 and 120),
  kategori     text not null default '',
  kuota        int  not null default 1 check (kuota between 1 and 20),
  token        text not null unique check (length(token) between 32 and 64),
  dibuka_pada  timestamptz,
  dihapus_pada timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists idx_guests_project on guests(project_id) where dihapus_pada is null;

create table if not exists rsvp (
  id            bigint generated always as identity primary key,
  guest_id      bigint not null references guests(id) on delete cascade,
  session_id    bigint not null references event_sessions(id) on delete cascade,
  status        text not null check (status in ('hadir','tidak')),
  jumlah_orang  int  not null default 0 check (jumlah_orang between 0 and 20),
  diubah_pada   timestamptz not null default now(),
  unique (guest_id, session_id)
);
create index if not exists idx_rsvp_sesi on rsvp(session_id, status);

create table if not exists checkins (
  id             bigint generated always as identity primary key,
  guest_id       bigint not null references guests(id) on delete cascade,
  session_id     bigint not null references event_sessions(id) on delete cascade,
  waktu          timestamptz not null default now(),
  petugas_tg_id  bigint not null,
  unique (guest_id, session_id)          -- ADR-06: scan kedua tidak menulis baris baru
);
create index if not exists idx_checkins_sesi on checkins(session_id, waktu);

create table if not exists audit (
  id          bigint generated always as identity primary key,
  project_id  bigint references projects(id) on delete cascade,
  aktor_tg_id bigint,
  aksi        text not null,
  entitas     text not null default '',
  entitas_id  text not null default '',
  detail      jsonb not null default '{}'::jsonb,
  waktu       timestamptz not null default now()
);
create index if not exists idx_audit_project on audit(project_id, waktu desc);

-- Kuota tamu tidak boleh terlampaui oleh jumlah orang di RSVP.
create or replace function cek_kuota_rsvp() returns trigger
language plpgsql as $$
declare kuota_ tamu int;
begin
  select kuota into kuota_ from guests where id = new.guest_id;
  if kuota_ is null then
    raise exception 'tamu % tidak ditemukan', new.guest_id;
  end if;
  if new.status = 'hadir' and new.jumlah_orang > kuota_ then
    raise exception 'jumlah orang (%) melebihi kuota tamu (%)', new.jumlah_orang, kuota_;
  end if;
  if new.status = 'tidak' and new.jumlah_orang <> 0 then
    raise exception 'tamu yang tidak hadir harus 0 orang';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_cek_kuota on rsvp;
create trigger trg_cek_kuota before insert or update on rsvp
for each row execute function cek_kuota_rsvp();

-- Rekap per sesi. security_invoker agar RLS tetap berlaku untuk pemanggil.
create or replace view v_rekap_sesi with (security_invoker = true) as
select
  s.project_id,
  s.id as session_id,
  s.nama as sesi,
  count(*) filter (where r.status = 'hadir')                      as tamu_hadir,
  coalesce(sum(r.jumlah_orang) filter (where r.status = 'hadir'), 0) as orang_hadir,
  count(*) filter (where r.status = 'tidak')                      as tamu_tidak,
  (select count(*) from guests g where g.project_id = s.project_id and g.dihapus_pada is null) as tamu_diundang,
  (select count(*) from checkins c where c.session_id = s.id)     as sudah_checkin
from event_sessions s
left join rsvp r on r.session_id = s.id
group by s.project_id, s.id, s.nama;

-- RLS: aktif di semua tabel, tanpa policy untuk anon/authenticated.
alter table projects       enable row level security;
alter table event_sessions enable row level security;
alter table members        enable row level security;
alter table guests         enable row level security;
alter table rsvp           enable row level security;
alter table checkins       enable row level security;
alter table audit          enable row level security;

-- Pastikan tidak ada policy longgar yang tertinggal dari percobaan sebelumnya.
do $$
declare t text;
begin
  foreach t in array array['projects','event_sessions','members','guests','rsvp','checkins','audit'] loop
    execute format('drop policy if exists %I on %I', 'akses_terbuka', t);
  end loop;
end $$;
