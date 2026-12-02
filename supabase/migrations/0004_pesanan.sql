-- 0004: katalog template, pesanan, dan pembayaran manual (QRIS/transfer)
create table if not exists templates (
  id bigint generated always as identity primary key,
  kode text not null unique,
  nama text not null,
  deskripsi text,
  gambar_url text,
  harga integer not null check (harga >= 0),
  aktif boolean not null default true,
  dibuat_pada timestamptz not null default now()
);
alter table templates enable row level security;

create table if not exists orders (
  id bigint generated always as identity primary key,
  project_id bigint not null references projects(id) on delete cascade,
  template_id bigint references templates(id),
  kode text not null unique,
  harga integer not null,
  status text not null default 'menunggu_bayar'
    check (status in ('menunggu_bayar','menunggu_verifikasi','lunas','batal')),
  bukti_file_id text,
  catatan text,
  dibuat_pada timestamptz not null default now(),
  dibayar_pada timestamptz,
  diverifikasi_oleh bigint
);
create index if not exists orders_status_idx on orders (status);
create index if not exists orders_project_idx on orders (project_id);
alter table orders enable row level security;

alter table projects add column if not exists template_id bigint references templates(id);

insert into templates (kode, nama, deskripsi, harga)
values ('boarding-pass', 'Boarding Pass', 'Undangan bergaya boarding pass dengan QR check-in per tamu', 49000)
on conflict (kode) do nothing;
