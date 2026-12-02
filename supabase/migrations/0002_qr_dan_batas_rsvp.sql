-- 0002_qr_dan_batas_rsvp.sql — token QR terpisah dari token link tamu.
alter table guests add column if not exists qr_token text;
create unique index if not exists uq_guests_qr on guests(qr_token) where qr_token is not null;

-- Batas waktu ubah RSVP disimpan di published_config (jsonb), bukan kolom baru,
-- supaya ikut skema versi terbit. Contoh: {"batas_rsvp": "2027-02-13T16:59:00Z"}

-- Catat kapan link tamu pertama kali dibuka (metrik "sudah membuka").
create or replace function catat_dibuka(p_token text) returns void
language sql as $$
  update guests set dibuka_pada = coalesce(dibuka_pada, now())
  where token = p_token and dihapus_pada is null;
$$;
