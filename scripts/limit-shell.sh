#!/bin/sh
# npm script-shell (.npmrc, ADR-T122-1, -2, -3): every `npm run` and `npx` command runs
# on two CPUs with a 1024 MB Node heap, and within a memory cap:
#   - inside an agent session or a batch (POPIS_LIMITED=1), the session's 1.5 GiB cap: no new
#     scope (it would sit beside the session's scope, outside its cap), and the command is the
#     first thing the kernel kills if the cap is hit;
#   - anywhere else, a scope of its own with 1.5 GiB and no swap (ADR-T123-1).
# npm calls it as `limit-shell.sh -c '<command>'`.

case " ${NODE_OPTIONS:-} " in
  *--max-old-space-size=*) ;;
  *) export NODE_OPTIONS="--max-old-space-size=1024${NODE_OPTIONS:+ $NODE_OPTIONS}" ;;
esac
export UV_THREADPOOL_SIZE=1

# Killed before the agent: a higher OOM score (raising it needs no privilege).
oom=$(cat /proc/$$/oom_score_adj 2>/dev/null || echo 1000)
if [ "$oom" -lt 500 ]; then echo 500 >/proc/$$/oom_score_adj 2>/dev/null || true; fi

# The first two CPUs this process may use (ADR-T122-3), as a list such as "0,1".
cpu=$(taskset -cp $$ 2>/dev/null | sed -n 's/.*: *//p' | tr ',' '\n' | awk -F- '
  { last = ($2 == "") ? $1 : $2; for (c = $1; c <= last && n < 2; c++) out = out (n++ ? "," : "") c }
  END { print out }')
if [ -z "$cpu" ]; then
  echo "popis: taskset unavailable; running without a CPU limit" >&2
  run_cpu() { exec /bin/sh "$@"; }
else
  run_cpu() { exec taskset -c "$cpu" /bin/sh "$@"; }
fi

if [ -n "${POPIS_LIMITED:-}" ]; then run_cpu "$@"; fi

export POPIS_LIMITED=1
if [ -n "$cpu" ] && systemd-run --user --scope --quiet true >/dev/null 2>&1; then
  exec systemd-run --user --scope --quiet \
    -p MemoryMax=1536M -p MemorySwapMax=0 -p AllowedCPUs="$cpu" \
    taskset -c "$cpu" /bin/sh "$@"
fi

echo "popis: systemd-run unavailable; limiting to CPUs $cpu and a 1024 MB Node heap only" >&2
run_cpu "$@"
