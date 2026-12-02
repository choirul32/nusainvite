# Undangan Boarding Pass

Undangan pernikahan berkonsep boarding pass: bot Telegram + Mini App untuk pemilik dan petugas, halaman web pribadi untuk tamu.

Status: **fondasi (M1)** — kerangka Next.js, verifikasi Telegram, sesi, skema + RLS. Belum ada data tamu sungguhan.

Yang sudah jalan: `GET /api/health`, `POST /api/auth/telegram`, `/u/[token]` (token salah → 404), 11 tes unit, `npm run build` lulus.

```bash
npm install
cp .env.example .env.local     # isi Supabase & token bot
npm run dev                    # http://localhost:3000
npm test                       # node --test (verifikasi initData, sesi)
```

- PRD: `docs/prd.md`
- Profil & stack: `docs/app-profile.md`
- Arsitektur & ADR: `docs/tech/README.md`
- Database: `supabase/migrations/`
- Design system: `docs/design/style-guide.md` · 12 layar di `docs/design/mini-app/`
- Roadmap: `roadmap.md`
- Kesiapan rilis: `checklist.md` + `release/readiness.html` (`node scripts/build-readiness.js .`)
