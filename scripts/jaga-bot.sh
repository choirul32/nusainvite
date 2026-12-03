#!/usr/bin/env bash
# Penjaga bot: hidupkan lagi kalau mati (OOM/409/429), buang duplikat.
set -u
APP=/opt/data/boardingpass
PAT='scripts/bot-poll\.ts'
LOG=/tmp/nusainvite-bot.log
JAGA=/tmp/jaga-bot.log

echo "$(date '+%F %T') penjaga mulai (pid $$)" >>"$JAGA"

while true; do
  jumlah=$(pgrep -f "$PAT" | grep -vc '^$')
  if [ "${jumlah:-0}" -eq 0 ]; then
    ( cd "$APP" && nohup node --env-file=.env.local scripts/bot-poll.ts >>"$LOG" 2>&1 & )
    echo "$(date '+%F %T') bot mati → start ulang" >>"$JAGA"
    sleep 20
  elif [ "$jumlah" -gt 1 ]; then
    pids=$(pgrep -f "$PAT" | sort -n)
    for p in $(echo "$pids" | head -n -1); do kill "$p" 2>/dev/null; done
    echo "$(date '+%F %T') duplikat $jumlah → disisakan $(echo "$pids" | tail -1)" >>"$JAGA"
    sleep 5
  else
    sleep 25
  fi
done
