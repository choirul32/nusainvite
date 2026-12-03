#!/usr/bin/env bash
# Penjaga RAM container (limit 2 GiB, tanpa swap).
# Tugas: catat pemakaian cgroup, dan bila hampir mentok, korbankan layanan dev
# boardingpass (next-server / bot) lebih dulu -- supaya kernel tidak memilih
# proses terbesar (gateway Hermes) sebagai korban OOM.
#
# Pakai:
#   INTERVAL=10 KILL_PCT=88 nohup bash /opt/data/scripts/memguard.sh &
#   KILL=0 bash /opt/data/scripts/memguard.sh     # mode pantau saja
set -u

LOG=${LOG:-/opt/data/logs/memguard.log}
WARN_PCT=${WARN_PCT:-72}
KILL_PCT=${KILL_PCT:-88}
INTERVAL=${INTERVAL:-15}
COOLDOWN=${COOLDOWN:-300}
KILL=${KILL:-1}
# sengaja TIDAK menyertakan pola hermes/dashboard: gateway tidak boleh dibunuh
PATTERN='next-server|scripts/bot-poll\.ts|npm start'

now()  { date '+%Y-%m-%d %H:%M:%S'; }
cur()  { cat /sys/fs/cgroup/memory.current 2>/dev/null || echo 0; }
mx()   { cat /sys/fs/cgroup/memory.max 2>/dev/null || echo 0; }
pct()  { awk -v c="$1" -v m="$2" 'BEGIN{printf "%d", (m>0 ? c*100/m : 0)}'; }
mib()  { echo $(( $1 / 1048576 )); }
top3() { ps -eo rss=,comm= --sort=-rss 2>/dev/null | head -3 | awk '{printf "%s=%dMiB ", $2, $1/1024}'; }

last_warn=0
last_kill=0
echo "$(now) start limit=$(mib "$(mx)")MiB warn=${WARN_PCT}% kill=${KILL_PCT}% kill_enabled=${KILL}" >> "$LOG"

while :; do
  c=$(cur); m=$(mx); p=$(pct "$c" "$m"); t=$(date +%s)

  if [ "$p" -ge "$KILL_PCT" ] && [ "$KILL" = "1" ] && [ $((t - last_kill)) -ge "$COOLDOWN" ]; then
    pids=$(pgrep -f "$PATTERN_UTAMA" | tr '\n' ' ')
    if [ -n "$pids" ]; then
      echo "$(now) CRIT ${p}% used=$(mib "$c")MiB -- korbankan web/build: $pids top=$(top3)" >> "$LOG"
      kill -TERM $pids 2>/dev/null
      sleep 5
      left=$(pgrep -f "$PATTERN_UTAMA" | tr '\n' ' ')
      [ -n "$left" ] && kill -KILL $left 2>/dev/null
      last_kill=$t
      continue
    fi
    botpids=$(pgrep -f "$PATTERN_BOT" | tr '\n' ' ')
    if [ -n "$botpids" ]; then
      echo "$(now) CRIT ${p}% used=$(mib "$c")MiB -- bot dikorbankan terakhir: $botpids top=$(top3)" >> "$LOG"
      kill -TERM $botpids 2>/dev/null
      sleep 3
      left=$(pgrep -f "$PATTERN_BOT" | tr '\n' ' ')
      [ -n "$left" ] && kill -KILL $left 2>/dev/null
      last_kill=$t
    else
      echo "$(now) CRIT ${p}% used=$(mib "$c")MiB -- tak ada layanan dev; top=$(top3)" >> "$LOG"
      last_kill=$t
    fi
  elif [ "$p" -ge "$WARN_PCT" ] && [ $((t - last_warn)) -ge 60 ]; then
    echo "$(now) WARN ${p}% used=$(mib "$c")MiB top=$(top3)" >> "$LOG"
    last_warn=$t
  fi

  size=$(stat -c%s "$LOG" 2>/dev/null || echo 0)
  if [ "$size" -gt 2000000 ]; then
    tail -c 500000 "$LOG" > "$LOG.tmp" 2>/dev/null && mv "$LOG.tmp" "$LOG"
  fi

  sleep "$INTERVAL"
done
