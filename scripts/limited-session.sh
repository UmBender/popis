#!/bin/sh
# Starts an agent session capped at 1.5 GiB of memory, without swap, together with every
# command it runs (ADR-T122-2): scripts/limited-session.sh claude [args…]
if [ $# -eq 0 ]; then
  echo "usage: scripts/limited-session.sh <command> [args…]   (e.g. claude, claude -c, agy)" >&2
  exit 2
fi
if ! systemd-run --user --scope --quiet true >/dev/null 2>&1; then
  echo "popis: systemd-run --user is unavailable; refusing to start an uncapped session" >&2
  exit 1
fi
exec systemd-run --user --scope --quiet \
  -p MemoryMax=1536M -p MemoryHigh=1280M -p MemorySwapMax=0 \
  env POPIS_LIMITED=1 "$@"
