-- Metrik produk (checklist A22.01): undangan dibuka, RSVP tersimpan, check-in tercatat.
-- Sengaja terpisah dari audit: volume tinggi, boleh dipangkas berkala.

create table if not exists metrik (
  id bigint generated always as identity primary key,
  project_id bigint not null references projects(id) on delete cascade,
  nama text not null check (nama in ('buka_undangan', 'rsvp_hadir', 'rsvp_tidak', 'check_in')),
  guest_id bigint references guests(id) on delete set null,
  session_id bigint references event_sessions(id) on delete set null,
  pada timestamptz not null default now()
);

create index if not exists metrik_project_nama_pada on metrik (project_id, nama, pada desc);
