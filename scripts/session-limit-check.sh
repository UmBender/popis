#!/bin/sh
# Claude Code SessionStart hook (.claude/settings.json, ADR-T122-2): warns when this session
# is not under a memory cap of at most 1.5 GiB. Prints nothing when it is.
cap=1610612736
if [ -n "${POPIS_CGROUP_DIR:-}" ]; then
  dirs=$POPIS_CGROUP_DIR
else
  path=$(cut -d: -f3 /proc/self/cgroup 2>/dev/null)
  dirs=""
  while [ -n "$path" ] && [ "$path" != "/" ]; do
    dirs="$dirs /sys/fs/cgroup$path"
    path=${path%/*}
  done
fi
for d in $dirs; do
  max=$(cat "$d/memory.max" 2>/dev/null) || continue
  case $max in
    '' | max) ;;
    *) if [ "$max" -le "$cap" ]; then exit 0; fi ;;
  esac
done
cat <<'MSG'
popis resource limit (ADR-T122-2): this session is NOT under the owner's 1.5 GiB memory cap.
Tell the owner, and suggest restarting it with `scripts/limited-session.sh claude` (or
`scripts/limited-session.sh claude -c` to continue). Until then, run every heavy command
through npm/npx only (the limit shell caps each one at 1 GiB), one at a time.
MSG
