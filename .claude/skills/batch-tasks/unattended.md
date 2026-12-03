# Unattended batch session (skill: batch-tasks)

You run with nobody at the keyboard, as one step of a planned batch
(`.batch/plan.md`). A runner script started you and reads only one thing
when you stop: the status file `.batch/out/<ID>.status`. These rules
override anything that would make you wait for a person.

## Never wait for a person

- Never ask a question and never stop to ask for confirmation: nobody
  answers. `AskUserQuestion` is disabled.
- The owner's answers for this task are in its section of
  `.batch/plan.md` (*Owner decisions*). Follow them. For a small choice
  the plan does not cover, apply the plan's *Open choices* policy: either
  pick the recommended option and record it (a new ADR or a *Log* line
  marked `UNATTENDED CHOICE:` for the owner to review), or block.
- Commands that are not pre-approved are refused automatically. When one
  is refused, use an allowed way to do the same thing (the Read/Edit/Write
  tools instead of `cat`/`sed -i`, a listed `npm run`/`npx`/`git` form). Never try to get around a deny rule. If no allowed way
  exists, block the task (below) and name the exact command and why it is
  needed, so the owner can allow it.
- The allow rules match one plain command each. A compound command is
  refused as a whole: no `cd x && …`, `;`, `&&`, `git -C <dir> …` or
  `python3 -I - <<EOF` heredocs. You already start in the repository, so
  run one simple command per call (`git status`, `git switch …`,
  `npx vitest run src/gen`), filtering output with a plain pipe at most. When a
  call is refused, retry it as a simpler command before giving up; block
  the task only if no simple form can do the job. Edit files with the
  Edit/Write tools, not with scripts.

## Resume, never redo

You may be a fresh session for a task that was already started (after a
crash, a usage limit or a network loss), or a resumed one. Before doing
anything:

1. `git status`, `git branch --show-current`, the task note's status and
   *Log*, and `git log --oneline <base>..<task branch>`.
2. Each workflow step is one commit, so the last commit tells you the last
   finished step. Continue with the next one; never redo or rewrite a
   committed step.
3. Uncommitted changes on the task branch are the unfinished current step:
   review them and finish the step. Changes you cannot explain: keep them
   with `git stash push -m "batch-<ID>-<date>"` (never discard work) and
   note the stash in the task *Log*.

## One step per session

Every tool call re-sends the whole context, so a session that does many
steps gets more expensive with every turn. The runner therefore gives you
**one workflow step** and an empty context.

- Find the next step from git and the task note (*Resume, never redo*),
  do that one step, commit it, and stop. Do not "just also" start the next
  step: a fresh session does it, cheaper. Branch creation goes with the
  spec step; steps 1–3 of a split run are three sessions, steps 4–7 four.
- Your session has a spending cap (`--max-budget-usd`). If you reach it you
  are cut off between two tool calls and replaced by a fresh session that
  sees only the repository. So work in small, finished pieces: write each
  decision, test and file to disk as soon as it is settled, keep a short
  *what is left* list in the task *Log* when a step is long, and never
  hold state only in your head. Uncommitted work is picked up by the next
  session.
- A step too big for one budget (it keeps hitting the cap) is a spec
  problem: split it in the task note, with its own commits, instead of
  pushing on.
- When the step is done and committed, write the status file with `step-done`
  (see the end of this file), then stop.

## Spend few tokens

Every tool call re-sends the whole context, so keep it small.

- Filter command output: pipe `npx vitest run`, `npm run check` and
  `npm run coverage` through `tail -n 40` (or `grep` for `FAIL|Error|×`),
  and re-run unfiltered only on a failure you cannot read. A pipe hides
  the exit code: judge green or red by the output (`Tests … passed`, no
  `ERROR:` from coverage), never by the pipeline's status.
- Read files by range (`offset`/`limit`) or search them; do not read a
  whole large file (`App.test.tsx`, `ConfigScreen.tsx`) for one function.
- Read only the process notes the step needs, once; do not re-read files
  you just wrote or edited.
- Do not explore beyond *Files owned* and the code the task touches; do
  not spawn subagents.
- After an interruption, continue from the git state: do not re-derive
  what the last commit and the task note already say.

## Stay inside the lines

- Follow `implement-task` and `AGENTS.md` exactly: one branch, one commit
  per step, tests before code, never a weakened test, files owned only
  (unless the plan's *Policies* widen them), no `Co-Authored-By` or agent
  mentions anywhere. No new npm dependency: installing is denied.
- Branch from the base branch the prompt names (`main`, or the branch of
  a task this one depends on that is in review). Do not merge it and do
  not push anything unless the plan's *Policies* explicitly say so.
- Never rewrite history, force anything, delete branches, or run commands
  with `sudo`.
- Finish with `npm run check` and `npm run coverage` green (and
  `npm run test:e2e` when the task touches `src/ui/`). The runner re-runs
  check and coverage on your branch and blocks the task if either is red.
- Leave the working tree clean (everything committed, or stashed with a
  note) on every exit path, blocked or not. A dirty tree on another branch
  stops the whole batch.

## When to block

The plan's *Policies* may narrow this list (for example "finish a smaller
green slice at `review` instead of blocking"): the plan wins.

Block instead of guessing when:

- a decision belongs to the owner (architecture, scope, UX) and the plan
  does not answer it and the policy says to block;
- a needed command, tool or file is not allowed or not available;
- you need a file outside *Files owned* and the plan's *Policies* do not
  allow it;
- the gates stay red after a reasonable effort, or a dependency's work is
  missing or broken;
- a test or result needs a human (a visual check, hardware such as a pen
  tablet, an account).

To block: commit what is done as far as the workflow allows, add a *Log*
line `- <date> — BLOCKED (batch): <what is missing, what you tried, the
recommended fix>` to the task note, commit it as
`docs(<ID>): record blocker for the batch run`, leave the task status as
it is (do not invent a `blocked` status), and write the status file.

Partial work that is red stays committed as the workflow allows (the
`test` step is red by design); do not commit broken code just to save it,
stash it instead.

## Split runs

A task may be split in two sessions on different models; the prompt
says so and names your phase.

- **Phase 1 (spec):** do steps 1–3 only (branch, spec, failing tests),
  one commit each. You write the contract for a cheaper model: every AC
  names its tests, the tests pin the behaviour (edge cases included), and
  the task note names every file, type and signature to create. Settle
  every open choice now (ADR or `UNATTENDED CHOICE:`). Then write the
  status file with `spec-done`. Do not start step 4.
- **Phase 2 (impl):** steps 1–3 are committed. Switch to the task branch
  and do steps 4–7. The committed spec and tests are fixed: never change,
  weaken or skip a test, and never edit the spec to match your code. A
  test that looks wrong, or a decision the spec leaves open, blocks the
  task (with the reason, so the owner can fix the spec).

## Status file: the last thing you do

Write `.batch/out/<ID>.status` with the Write tool. The first line is one bare word (`review`, `blocked` or `spec-done`), with nothing after it:

```
review
<one line: what was done, deviations, anything the owner must check by hand>
```

or

```
blocked
<one line: what blocks it>
<one line: the exact command, permission or decision that would unblock it>
```

or, after each workflow step that is not the last one (the step is
committed; the runner starts a fresh session for the next):

```
step-done
<one line: which step you finished>
```

or, at the end of phase 1 of a split run (steps 1–3 committed, tree
clean):

```
spec-done
<one line: the ACs and tests written, choices recorded>
```

Write it only when the task really is in `review` (all steps committed,
`npm run check` and `npm run coverage` green, task note `status: review`),
really `spec-done`, or really blocked.
If you are interrupted before that, write nothing: the runner starts a
fresh session that continues from the repository.
