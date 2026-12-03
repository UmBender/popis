# Batch plan — <date>

Written in the plan phase with the owner; read by every unattended
session (`unattended.md`). The order and bases are in `.batch/queue`.

## Policies

- **Merge:** no — tasks stop at `status: review`; a task that depends on
  another task in this batch branches from that task's branch.
- **Push:** no (impossible from the sandbox: no credentials).
- **Open choices** (small decisions the plan does not cover):
  `decide-and-record` — pick the recommended option and record it as an
  ADR or a `UNATTENDED CHOICE:` *Log* line — or `block` (`blocked-owner`).
- **Commands:** every command runs in the sandbox except the deny list of
  `.batch/settings.json`; changes to that list: <none, or which and why>.
- **Test repairs:** wrong tests are repaired in audited
  `test(<ID>): repair` commits (`TEST REPAIR:` in the *Log*); a behaviour
  disagreement goes to `repair`. <Narrower rules for this batch, if any.>
- **Time:** stop starting new attempts after <time or "none">
  (`BATCH_STOP_AT`).

## Prerequisites (done by the owner before `run`)

- [ ] `npm ci` done and `npx playwright install --only-shell chromium` done
      (installing is denied inside the batch, and the sandbox cannot
      write outside the repository).
- [ ] Logged in to Claude Code (`claude` works), network up, `bwrap`
      installed.
- [ ] Working tree clean on `main`.
- [ ] `batch.sh check` green (includes the sandbox self-test).

## Order

| # | Task | Base | Depends on | Expected | Risk of blocking |
|---|------|------|------------|----------|------------------|
| 1 | T… | main | — | <size> | <low/medium/high: owner decision or machine, why> |

## T… <title>

- **Owner decisions:** <answers to the questions asked in the plan phase>
- **Recommended defaults** for choices likely to come up: <…>
- **Tools** the task needs (installed, in `.batch/requires`): <tool → why>
- **Block if** (`blocked-owner` or `blocked-env` only): <a decision the
  plan leaves open, or a machine condition>
- **Manual checks left for the owner** (never a reason to block): <…>
