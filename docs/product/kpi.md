# KPI dan tinjauan mingguan

Diperbarui: 2 Des 2026 · Ditinjau setiap Senin, 08.00 WIB.

## KPI utama (per minggu)

| KPI | Definisi | Target awal | Sumber |
| --- | --- | --- | --- |
| Acara dibuat | `projects` baru | 10 | DB |
| Acara terbit | `published_at` tidak null | 7 (70% dari dibuat) | DB |
| Konversi bayar | terbit yang `orders.status='lunas'` | 50% | DB |
| Undangan dibuka | event `buka_undangan` | ≥ 80% tamu per acara | `metrik` |
| RSVP terisi | event `rsvp_hadir` + `rsvp_tidak` ÷ tamu | ≥ 60% sebelum H-3 | `rsvp` |
| Check-in hari-H | `checkin` ÷ RSVP hadir | ≥ 80% | `checkins` |
| Waktu buat acara | `/buat` sampai `/terbit` | < 20 menit | wawancara |
| Keluhan per acara | tiket bantuan ÷ acara aktif | < 0,5 | catatan support |

## Cara mengambil angka

```sql
-- acara baru & terbit 7 hari terakhir
select count(*) filter (where created_at >= now() - interval '7 days') as dibuat,
       count(*) filter (where published_at >= now() - interval '7 days') as terbit
  from projects;

-- event 7 hari terakhir per acara
select project_id, nama, count(*) from metrik
 where pada >= now() - interval '7 days' group by 1, 2 order by 1;

-- konversi pembayaran
select count(*) filter (where status = 'lunas')::float / greatest(count(*), 1) as rasio from orders;
```

## Template catatan mingguan

```
Minggu: <tanggal>
Acara dibuat / terbit: __ / __
Pembayaran lunas: __ (__%)
Undangan dibuka: __ (rata-rata __% per acara)
RSVP terisi H-3: __%
Check-in hari-H: __%
Keluhan: __ (ringkas)
Satu hal yang diperbaiki minggu ini: __
Satu hipotesis untuk minggu depan: __
```

## Aturan tinjauan

- Angka diambil Senin pagi, bukan dirata-rata dari ingatan.
- Bila satu KPI turun dua minggu berturut-turut, tulis satu hipotesis dan satu
  percobaan kecil untuk minggu berikutnya.
- Jangan menambah KPI baru sebelum ada tiga minggu data untuk KPI yang ada.
