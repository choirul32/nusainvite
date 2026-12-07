# Nusainvite

Nusainvite — undangan pernikahan berkonsep boarding pass: bot Telegram + Mini App untuk pemilik dan petugas, halaman web pribadi untuk tamu.

Status: **fondasi (M1)** — kerangka Next.js, verifikasi Telegram, sesi, skema + RLS. Belum ada data tamu sungguhan.

Yang sudah jalan: `GET /api/health`, `POST /api/auth/telegram`, `/u/[token]` (token salah → 404), 11 tes unit, `npm run build` lulus.

```bash
npm install
npm test                       # 21 tes: initData, sesi, SQL + RLS (PGlite)

# Coba tanpa Supabase (Postgres WASM, data di .data/devdb)
npm run seed                   # cetak 2 link tamu contoh
npm run dev:local              # http://localhost:3000/u/<token>

# Dengan Supabase
cp .env.example .env.local     # DATABASE_URL + token bot
npm run dev
```

- PRD: `docs/prd.md`
- **Keputusan produk terbaru (v2): `docs/product/keputusan-v2.md`** — menggantikan asumsi PRD yang bertentangan
- **Rencana kerja v2: `docs/engineering/rencana-v2.md`** (7 fase, 3 tahap)
- Profil & stack: `docs/app-profile.md`
- Arsitektur & ADR: `docs/tech/README.md`
- Database: `supabase/migrations/`
- Design system: `docs/design/style-guide.md` · 12 layar di `docs/design/mini-app/`
- Roadmap: `roadmap.md`
- Kesiapan rilis: `checklist.md` + `release/readiness.html` (`node scripts/build-readiness.js .`)
