---
name: batch-tasks
description: Plan a list of tasks from docs/tasks with the owner, then run them unattended (e.g. overnight), one agent session at a time (Claude Code or Google's agy), each in a bwrap sandbox with every command allowed except a short deny list, surviving usage limits, network loss, crashes and reboots; a task blocks only for an owner decision or a machine problem, and the rest continues. Use when asked to plan, run, resume or report a batch of tasks, or to "implement these tasks while I sleep".
argument-hint: plan <IDs…> | status | report | resume | triage
---

# batch-tasks

Implements several tasks without anyone at the keyboard. Two phases:

1. **Plan** (interactive, `/batch-tasks plan T75 T54 …`): settle everything
   that would need the owner *before* the run. Writes `.batch/plan.md`,
   `.batch/queue`, `.batch/settings.json` and `.batch/requires`.
2. **Run** (unattended, started by the owner from a terminal):
   `.claude/skills/batch-tasks/batch.sh run`. One non-interactive session
   per workflow step, in queue order, never two at once. Each session
   follows `implement-task` plus `unattended.md`.

Files: `batch.sh` (runner), `sandbox.sh` (the bwrap every session and gate
runs in), `approve.py` (answers the permission prompts that remain),
`deny_rules.py` (the deny check shared with the agy gate), `junit-check.py`
(spec gate), `agy-gate.py`, `unattended.md` (rules appended to every
session's system prompt), `settings.template.json` (the deny list),
`plan.template.md`, `tests/` (`python3 -m unittest discover -s
.claude/skills/batch-tasks/tests`). State lives in `.batch/` (git-ignored).
Decisions: ADR-0003, ADR-T73-1, ADR-T81-1, ADR-T81-2, ADR-T81-3.

## Sandbox instead of an allow list (ADR-T81-1, ADR-T81-3)

Every Claude Code session runs in `sandbox.sh`, a `bwrap`:

- the repository writable; the rest of the system read-only; `/tmp` and
  `/run/user/<uid>` private (no D-Bus, keyring or SSH agent); the network
  open (the API needs it);
- `~/.ssh`, `~/.gnupg`, `~/.config/gh`, git, npm and agy credentials
  hidden, `SSH_AUTH_SOCK` unset: a push cannot authenticate;
- `~/.claude` and `~/.claude.json` writable, the user's settings, skills,
  agents, commands, hooks and plugins read-only;
- `.git/config`, `.git/hooks` and `.batch/` read-only except
  `.batch/out/`: a session cannot touch the runner's state, queue, plan or
  copy, nor leave a hook the runner would run.

Inside, the session runs in `bypassPermissions` with the deny list of
`.batch/settings.json` (`git push`, `reset --hard`, `rebase`,
`branch -D/-d`, `commit --amend`, `filter-branch`, `tag`,
`stash drop/clear`, `clean`, `npm install`, `sudo`, `claude`, `agy`); the
template also turns commit and PR attribution off. Measured with
`claude` 2.1.335: deny rules hold in this mode, but they match text
(`git -C . push` needs its own rule), and Claude Code still asks before
`sed -i`, `node -e`, `env X=1 …` and `bash -c …`. Those prompts go to
`approve.py` (`--permission-prompt-tool mcp__batch__approve`), which
allows them unless a deny rule matches, also inside quotes, and logs each
answer to `.batch/out/<ID>-approvals.jsonl`. Sessions use
`--strict-mcp-config`: none of the user's MCP servers. The runner's own
gates (`BATCH_VERIFY`, the spec gate) run in the same sandbox, since a
session can change `package.json`.

**Ref guard.** Before each session the runner records `refs/heads`,
`refs/tags`, the stash and a hash of `.batch/{queue,settings.json,plan.md,
requires,state/*}`. After it:

- a branch other than the task's that moved, appeared or disappeared, or a
  new tag, is put back with `git update-ref`; what the session made is
  kept under `refs/batch/rescue/<ID>-<time>/…`; the task becomes
  `blocked-env` and the report explains;
- a stash entry that left the stash (pop is allowed) is kept at
  `refs/batch/stash/<sha>` and listed, without blocking;
- changed runner files are restored from the copy (`blocked-env`).

The runner calls git with `core.hooksPath=/dev/null`, and each `run`
writes `git bundle --all` to `.batch/backup.bundle`.

**agy** runs outside the sandbox (its login lives in the keyring, reached
over D-Bus, which would undo the sandbox). `agy-gate.py`, a `PreToolUse`
hook in `.agents/hooks.json`, applies the same deny list (`deny_rules.py`),
rewrites every allowed `run_command` to run inside `sandbox.sh`
(`OverwriteArgs`: `CommandLine`, plus `BypassSandbox` because agy's own
sandbox mounts `.git` read-only), refuses file-tool writes outside the
repository or into `.git/config`, `.git/hooks`, `.batch/` (except
`.batch/out/`), denies asking the user, and logs every call to
`.batch/logs/<ID>-tools.jsonl`. It also denies shell sleep/setTimeout
polling loops and paces `manage_task(status)` calls (~25 s,
`BATCH_POLL_PACE_SECONDS`) so waiting on long commands does not burn
context re-reads. Verified with agy 1.5.22: a command ran
with `BATCH_SANDBOX=1` and could not write to `$HOME`. The rules of
`unattended.md` plus `unattended-agy.md` go in the first prompt; agy has
no spending cap, only the phase-per-session rule.

`run` and `check` re-exec from `.batch/runner/`, a copy of this folder
extracted from `main`: task branches made before a runner change carry an
older `batch.sh`. They also install `.agents/` (the gate and a link
`.agents/skills → .claude/skills`), ignored through `.git/info/exclude`.
Commit runner changes to `main` before starting a run.

## Small sessions (why the usage limit lasts)

Every tool call re-sends the whole context, so the cost of a session grows
with its turns *and* its context (ADR-T73-1). So:

- **One phase per session (default, ADR-0003).** With
  `BATCH_STEP_MODE=phase`, phase 1 does steps 1–4 (branch+spec, failing
  tests, models — still one atomic commit per step) and writes
  `step-done` (or `spec-done` in a split task); phase 2 does steps 5–7
  (behaviour, quality, docs — one commit per step) and writes `review`.
  Set `BATCH_STEP_MODE=step` to fall back to one workflow step per
  session.
- **Spending cap per session** (`BATCH_SESSION_BUDGET`, `--max-budget-usd`,
  default 1.50 USD). A session that reaches it is cut off between two tool
  calls; if it left the repository different, a fresh session continues
  from git, otherwise it counts as a failed attempt. After
  `BATCH_MAX_SESSIONS` (30) sessions in one phase the task is
  `blocked-owner` (the step needs splitting).
- **Never `--resume`.** After a usage limit, a network loss, a crash, a
  restart or a rejected gate, the new session is fresh and continues from
  the repository; its prompt says why it was started.
- **No progress is a failed attempt**: a session that says `step-done`
  without changing the branch tip or the working tree counts as one of the
  `BATCH_MAX_ATTEMPTS`.
- `batch.sh cost` lists sessions, USD and the largest cache-read per task,
  from the logs: look at it before the limit does.

## Split tasks (strong model specs, cheap model implements) (ADR-T81-2)

A queue line with `impl=<model>[/<effort>]` runs the task in phases:

1. **spec**, on `model=`/`effort=`: steps 1–4 (branch, spec, failing tests,
   models with `throw new Error("todo")`), then `spec-done`. The runner
   runs the **spec gate** on the branch, in the sandbox:
   - at least two commits over the base and a clean tree;
   - `BATCH_SPEC_TYPECHECK` (default `npx tsc --noEmit`) green;
   - `BATCH_SPEC_TESTS` (default `npx vitest run --changed {base}
     --reporter=junit --outputFile={junit}`) writes a JUnit report that
     `junit-check.py` reads: tests in files the spec did not change pass,
     and no test fails by `BATCH_SPEC_BAD_FAILURES` (`document is not
     defined`, a missing module, a syntax error, `is not a function`, …).
     Assertion, `todo` and missing-element failures pass.
   A failed gate starts a new spec session (spec model) pointing at
   `.batch/logs/<ID>-spec-gate.log`, at most `BATCH_SPEC_RETRIES` (2)
   times; then `blocked-owner`. Green: `phase=impl`, `spec_tip` recorded.
2. **impl**, on the impl model: steps 5–7, ending in `review`. The session
   may repair a wrong test in a `test(<ID>): repair …` commit with a
   `TEST REPAIR:` *Log* line. After every impl session the runner
   **audits** each commit since `spec_tip` that touches test files
   (`BATCH_TEST_FILES`): the count of `BATCH_TEST_COUNT` (`expect(`,
   `it(`, `test(`) may not fall, no added line may match `BATCH_TEST_SKIP`
   (`.skip`, `.only`, `.todo`, …), no file under `BATCH_TEST_FROZEN`
   (`tests/regressions/`) that the base branch has may change, be removed or
   renamed (the task's own may, ADR-T108-1). A failing commit is reverted
   (`revert(<ID>): …`) and costs an attempt; changed expectations
   (`BATCH_TEST_EXPECT`) go to *Test changes to review* in the report.
3. **repair**: an impl session that disagrees with a test about the
   behaviour writes `repair` with the reason. A session on the spec model
   decides (`TEST REPAIR:` or `TEST UPHELD:`), its commits audited the same
   way, and the impl phase continues. More than `BATCH_REPAIR_RETRIES` (2)
   rounds: `blocked-owner`.

For another stack, set the commands and patterns per project (e.g.
`BATCH_SPEC_TESTS='uv run pytest --junitxml={junit}'`). Usage limits,
crashes and `unblock` continue the current phase from git; `reset` starts
over from the spec phase. Worth it when the hard part is deciding what to
build; for a task whose code is the hard part (an interpreter, a tricky
algorithm), one stronger session spends less than a cheap model failing
the gates.

## What can go wrong, and what happens

| Event | Handling |
|-------|----------|
| Usage limit | Waits until the limit is restored, with no cap: sleeps until the printed reset time if there is one, then checks every `BATCH_LIMIT_WAIT` (15 min) with a one-line probe session until Claude answers again, and continues with a fresh session from git (never `--resume`). Never counted as a failed attempt. |
| Network down | Runner checks `api.anthropic.com` before every attempt and after a failure, waits until it answers, resumes. |
| PC crash, reboot, killed runner | State files are written atomically. Run `batch.sh run` again: the task marked `running` gets a fresh session that continues from the git state. |
| Laptop going to sleep | The runner holds a `systemd-inhibit` lock (sleep, idle, lid switch) while it runs. |
| A test eats the RAM | The whole batch (agents and commands) runs in a `systemd-run --user --scope` capped at 1.5 GiB without swap (`MemoryHigh=1280M`, `MemoryMax=1536M`, ADR-T122-2); commands carry a higher OOM score, so the test dies, not the agent. |
| A command | Allowed, in the sandbox, unless it is on the deny list; a denied one is refused, never a prompt, and the session does without it or blocks `blocked-env`. |
| A question for the owner | `AskUserQuestion` is disabled. The session follows the plan's answers and its *Open choices* policy, or blocks `blocked-owner`. |
| Session commits on `main`, deletes a branch, adds a tag | The ref guard puts it back, keeps the session's work under `refs/batch/rescue/`, marks `blocked-env`. |
| Spec with tests that can never pass | The spec gate rejects it; a new spec session fixes it (2 times), then `blocked-owner`. |
| A wrong test found while implementing | Repaired in an audited `test(<ID>): repair` commit, or `repair` → the spec model decides. |
| Session claims success wrongly | Runner re-runs `npm run check` (`BATCH_VERIFY`) — or `npm run check:full && npm run test:e2e` (`BATCH_VERIFY_FULL`) when the queue line sets `verify=full` — on the task branch in the sandbox; red or a dirty tree → a fresh session with the log, as a failed attempt. |
| Session hangs or loops | Each attempt is killed after `BATCH_TASK_TIMEOUT` (4 h) and replaced by a fresh session; after 2 failed attempts the task is `failed`. |
| Blocked or failed task | Recorded with the reason; the batch moves on. Queued tasks that depend on it become `skipped`. |
| Two runners | `flock` on `.batch/lock`: the second one exits. |
| Dirty tree on a foreign branch, disk below 5 GB | The batch stops (safe) instead of mixing work. |

Task statuses in `.batch/state/<ID>`: `pending`, `running`, `review`,
`blocked-owner` (a decision the plan does not cover), `blocked-env` (the
machine, or a guard violation the runner undid), `failed`, `skipped` (plus
`phase=spec|impl|repair` for a split task); an old `blocked` reads as
`blocked-owner`. Task notes keep the workflow statuses; a blocker is a
*Log* line, never a new status.

## Plan phase (`plan <IDs…>`)

Do this with the owner present; it is the only time questions are allowed.

1. **Preflight.** Working tree clean on `main`; `.batch/` git-ignored (add
   `/.batch/` to `.gitignore` if missing, with the owner's OK). If an old
   `.batch/` exists, show `batch.sh status` and ask whether to archive it
   (`mv .batch .batch-<date>`).
2. **Read** every listed task note, its `depends_on`, *Files owned*,
   *Proposal* and expected ACs, plus the ADRs and code it touches.
3. **Order.** Topological order by `depends_on`. A dependency outside the
   batch must be `done`; otherwise ask whether to add it or drop the task.
   Base of each task: `main`, or `after:<ID>` when it depends on a batch
   task (merge policy "no"). Prefer independent tasks early so a blocker
   costs less.
4. **Questions.** For each task, list every decision the spec step would
   otherwise ask the owner (architecture choices, scope, tools, risky
   deviations, out-of-scope boundaries) and ask them now, batched with
   `AskUserQuestion` (recommended option first). Also ask the policies:
   merge (default no), push (default no, and impossible from the
   sandbox), open choices (`decide-and-record` or `block`), stop time.
5. **Tools.** Commands no longer need approving; tools do need to exist.
   For each task, list the tools, browsers and packages its steps will
   need; check each with `command -v`; anything missing becomes a
   prerequisite the owner installs now (`npm install` and `sudo` are
   denied in the batch, and the sandbox cannot write outside the
   repository). A task that needs a new npm dependency needs its ADR and
   the install done in the plan phase. Put tool names in `.batch/requires`.
6. **Risks.** Mark per task what is likely to need the owner (a big design
   choice) or the machine (hardware, an account), and decide with the
   owner: prepare it now, accept the risk, or drop the task. A visual
   check is not a blocker: it goes to *Manual checks*.
7. **Write the files:**
   - `.batch/plan.md` from `plan.template.md` (policies, prerequisites,
     order, one section per task with owner decisions, defaults, tools,
     when to block, manual checks);
   - `.batch/queue`: one line per task, `<ID> <base>`, in order,
     optionally followed by `agent=<claude|agy>`, `model=<name>` and
     `effort=<level>` for that task (defaults: `BATCH_AGENT`,
     `BATCH_MODEL`, `BATCH_EFFORT`: claude, sonnet, medium; for agy the
     model is an id from `agy models`, such as `gemini-4-hydrogen-high`).
     Pick them with the owner to spare the usage limit: the cheapest model
     and effort that the task's risk allows (mechanical or content-heavy
     work → sonnet medium; tricky logic → sonnet high; broad design
     judgment → opus). `impl=<model>[/<effort>]` **splits** the task (see
     *Split tasks*), e.g. `T32 main model=opus effort=high impl=haiku`.
     Add `verify=full` on large or cross-cutting tasks to require full
     global coverage (`npm run check:full`) and the full Playwright suite
     (`npm run test:e2e`) in step 6 and on `review` (default `verify=check`
     leaves global coverage and full E2E for large tasks and `main`
     integration);
   - `.batch/settings.json`: a copy of `settings.template.json`. Add deny
     rules for anything the plan forbids; never add allow rules (they do
     nothing in `bypassPermissions`). Removing a deny rule (say, to let a
     task tag) needs the owner's explicit OK in the plan;
   - `.batch/requires`: one tool per line.
8. **Show** the owner the plan and the deny list, and run `batch.sh
   check` (it also runs the sandbox self-test); fix every `FAIL`.
9. **Hand over** the start command (below). Do not start it yourself: the
   runner must outlive this session, and only one session may run.

## Starting the run (owner, in a terminal)

```sh
.claude/skills/batch-tasks/batch.sh check       # all ok?
tmux new -d -s popis-batch '.claude/skills/batch-tasks/batch.sh run'
# or: nohup .claude/skills/batch-tasks/batch.sh run >/dev/null 2>&1 &
```

Close interactive Claude sessions on this repo first (one session at a
time). Optional limits: `BATCH_STOP_AT=$(date -d 'tomorrow 07:30' +%s)`,
`BATCH_TASK_TIMEOUT=10800`. Desktop notifications (`notify-send`,
override with `BATCH_NOTIFY_BIN`, disable with `BATCH_NOTIFY=off`) fire
for tasks entering `review`/`skipped`/`blocked-*`/`failed`, network or
usage-limit waits, stops, and batch completion (critical urgency for
blockers, failures, unexpected stops, and completion).

To stop a running batch gracefully without interrupting the current
work:

```sh
.claude/skills/batch-tasks/batch.sh stop                # finish current task, then stop
.claude/skills/batch-tasks/batch.sh stop --after-step   # finish current step, then stop
.claude/skills/batch-tasks/batch.sh stop --clear        # cancel a pending stop
```

Starting `batch.sh run` later clears any leftover stop request and
continues from where the batch stopped.

After a crash or reboot: run the same command again. To resume
automatically after a reboot, a user service can start it at boot
(needs `loginctl enable-linger $USER`):

```ini
# ~/.config/systemd/user/popis-batch.service
[Unit]
Description=popis task batch
After=network-online.target

[Service]
Type=simple
WorkingDirectory=%h/popis
ExecStart=%h/popis/.claude/skills/batch-tasks/batch.sh run

[Install]
WantedBy=default.target
```

Enable it only for the night (`systemctl --user enable --now
popis-batch`), disable it in the morning; a finished batch exits at once.

## Morning (`status`, `report`, `triage`)

- `batch.sh status` — one line per task; `batch.sh report` — writes and
  prints `.batch/report.md`: status and reason, guard actions (refs put
  back, stash entries kept), test-audit reverts, commits, log paths, and
  *Test changes to review* (expectations changed by `TEST REPAIR`
  commits).
- **Triage** (`/batch-tasks triage`):
  - `blocked-owner`: read the status file, the *Log* and the last
    `.batch/logs/<ID>-*.json`; put the question to the owner, write the
    answer in the plan (or the note), then `batch.sh unblock <ID>`.
  - `blocked-env`: fix the machine (install the tool, free the disk, log
    in), or, for a guard violation, look at `refs/batch/rescue/…` and
    `.batch/logs/<ID>-guard.log`, keep what is worth keeping on the task
    branch, then `unblock`.
  - `failed`: read the attempts' logs (`-verify.log`, `-spec-gate.log`,
    `-audit.log`) and decide between `unblock` (a fresh session continues
    from git) and `reset` (starts over).
  - `review`: go through *Test changes to review*, the `TEST REPAIR:`,
    `TEST UPHELD:` and `UNATTENDED CHOICE:` lines and the manual checks
    with the owner, then integrate as usual (merge `--no-ff` in queue
    order, then a `docs: integrate <ID>` commit setting the task note to
    `done`).
  - Delete `refs/batch/*` once the owner has seen them
    (`git for-each-ref refs/batch`).
- `resume`: same as starting the run again.
