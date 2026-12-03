# Penjaga proses bot & web

Container ini dibatasi **2 GiB tanpa swap**. Dua hal membuat bot Telegram mati
sendiri tanpa menyentuh kode:

1. **OOM killer kernel** — saat memori mentok, kernel memilih korban. Kernel bisa
   membunuh `bot-poll` atau `next-server`. Bukti di `/sys/fs/cgroup/memory.events`
   (`oom_kill` bertambah setiap kali gateway restart).
2. **`scripts/memguard.sh`** — penjaga yang sengaja mengorbankan layanan dev di
   atas 88% supaya gateway Hermes tidak dibunuh kernel. Versi lama mengorbankan
   bot bersamaan dengan web.

## Yang dipasang sekarang

- **`node` langsung, tanpa `npm run bot`** — `npm` membawa proses wrapper ~70 MB
  yang tidak berguna di runtime. `scripts/bp.sh start-bot` sekarang menjalankan
  `node --env-file=.env.local scripts/bot-poll.ts`.
- **`scripts/jaga-bot.sh`** — memeriksa tiap 25 detik:
  - bot tidak ada → hidupkan lagi (log `bot mati → start ulang`)
  - ada dua instans → sisakan yang terbaru (mencegah 409 *Conflict getUpdates*)
- **`memguard.sh` dua tingkat**:
  1. korban pertama: `next-server`, `next-build`, `npm start`
  2. bot hanya dikorbankan bila setelah web dibunuh memori masih ≥ 88%,
     dan `jaga-bot.sh` akan menghidupkannya kembali

## Menjalankan

```bash
cd /opt/data/boardingpass
bash scripts/jaga-bot.sh &                 # penjaga bot
INTERVAL=20 KILL_PCT=88 bash /opt/data/scripts/memguard.sh &
```

Periksa:

```bash
pgrep -af 'scripts/bot-poll.ts'   # harus satu proses node
tail -5 /tmp/jaga-bot.log         # riwayat mati/hidup
tail -3 /data/logs/memguard.log   # tekanan memori
cat /sys/fs/cgroup/memory.events  # oom_kill
```

## Batasan

Penjaga ini hidup di dalam container. Kalau container/gateway sendiri restart,
keduanya ikut mati dan perlu dijalankan lagi — atau daftarkan sebagai layanan
di level host. Yang tidak bisa dilakukan dari dalam: menaikkan batas 2 GiB.
