#!/bin/sh
# npm script-shell (.npmrc, ADR-T122-1): every `npm run` and `npx` command runs
# within 1 GiB of memory (no swap) and one CPU, so a test run cannot take the
# machine down. npm calls it as `limit-shell.sh -c '<command>'`.

# Nested scripts (`npm run check` -> `npm run lint` ...) share the outer limit.
if [ -n "${POPIS_LIMITED:-}" ]; then exec /bin/sh "$@"; fi

export POPIS_LIMITED=1
export NODE_OPTIONS="--max-old-space-size=768${NODE_OPTIONS:+ $NODE_OPTIONS}"
export UV_THREADPOOL_SIZE=1

# The first CPU this process may use.
cpu=$(taskset -cp $$ 2>/dev/null | sed -n 's/.*: *\([0-9]*\).*/\1/p')
if [ -z "$cpu" ]; then
  echo "popis: taskset unavailable; running without CPU or memory limits" >&2
  exec /bin/sh "$@"
fi

if systemd-run --user --scope --quiet true >/dev/null 2>&1; then
  exec systemd-run --user --scope --quiet \
    -p MemoryMax=1G -p MemorySwapMax=0 -p AllowedCPUs="$cpu" \
    taskset -c "$cpu" /bin/sh "$@"
fi

echo "popis: systemd-run unavailable; limiting to CPU $cpu and a 768 MB Node heap only" >&2
exec taskset -c "$cpu" /bin/sh "$@"
