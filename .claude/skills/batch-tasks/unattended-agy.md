
## Running under agy (Antigravity CLI)

- agy itself runs outside the batch sandbox, but every command you run
  goes through a gate (`.agents/hooks.json` runs
  `.batch/runner/agy-gate.py`) that runs it **inside** the sandbox
  described above: the repository writable, the rest read-only, no
  credentials. The gate also refuses the deny list of
  `.batch/settings.json` (written in Claude Code syntax: `Bash(<glob>)`
  rules apply to `run_command`, including commands quoted in others). A
  denied call comes back with the reason: follow it; never retry the same
  call or work around it. Never set `BypassSandbox` yourself.
- Your file tools may write only inside the repository, and not in
  `.git/config`, `.git/hooks` or `.batch/` except `.batch/out/`.
- Where these rules name Claude Code tools (Read, Edit, Write, Grep,
  AskUserQuestion), use your equivalents (the view, edit and write file
  tools, the search tool). Asking the user is denied: nobody answers.
- Skills live in `.claude/skills/<name>/SKILL.md` (also reachable as
  `.agents/skills`). `AGENTS.md` is the project's rulebook: follow it
  exactly, including commits with no `Co-Authored-By` or agent trailer.
- Commit with `git commit -m "<message>"` (one `-m` per paragraph); the
  message ends with the `Refs:` line, nothing after it.
- Your turn ends the session. Never end it while a command still runs in
  the background (a long `npm run test:e2e` or `coverage` that came back
  as a background task): wait for it to finish, read its result, and
  keep going until the step is committed and the status file is
  written. Ending early counts as a failed attempt, and two of them fail
  the task.
