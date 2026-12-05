---
name: run-popis
description: Run, start, build, screenshot or manually check the popis web app (Vite + React drills) by driving it in headless Chromium. Use when asked to run the app, see how it looks, take screenshots, or confirm a UI change works in the real app.
---

# run-popis

popis is a browser-only Vite app. `driver.mjs` starts its own Vite dev server,
opens headless Chromium (the repo's `@playwright/test`) and runs one command
per stdin line. All paths are relative to the repo root.

## Setup

Verified on Fedora with Node 22.23.1.

```bash
npm ci
npx playwright install chromium
```

On Fedora, Playwright warns that the OS is not supported and downloads the
Ubuntu build. It works.

## Run (agent path)

```bash
npm run contests:fetch   # needs network; see Gotchas
node .claude/skills/run-popis/driver.mjs <<'EOF'
wait 1000
ss home
click button ▸ Cálculo
click radio Aritmética
ss arithmetic-menu
press Enter
wait 500
ss arithmetic-round
text [data-testid=round-exit-hint]
press Escape
reset
press Enter
wait 500
ss daily-round
reset
size 390 844
ss home-phone
eval document.documentElement.scrollWidth
EOF
```

Screenshots go to `$SHOTS` (default: `popis-shots/` in the temp directory); the
driver prints each path. Open the PNGs and look at them. The exit code is 1 if a command fails
(see `failure.png`) or the page logged an error (see the `page errors:` line).

| Command | Effect |
|---------|--------|
| `goto [#hash]` | load the app, optionally at a hash link |
| `reset` | clear `localStorage` and reload |
| `size W H` | resize the viewport (starts at 1280×720) |
| `click <role> <name>` | click by ARIA role and exact accessible name |
| `press <key>` / `type <text>` | keyboard input |
| `wait <ms>` | pause |
| `ss <name>` | screenshot of the viewport to `$SHOTS/<name>.png` |
| `text [selector]` | print the visible text |
| `eval <js>` | evaluate a one-line expression and print it as JSON |

## Run (human path)

`npm run dev`, then open the printed URL. Ctrl-C stops it.

## Gotchas

- The app opens on the home screen. Menu items are `radio`s in the tree
  (`click radio Aritmética`), not links or buttons. The tree has six groups,
  closed at first and one open at a time; a closed group is inert, so open it
  first (`click button ▸ Cálculo`).
- The tree disappears during a round. `press Escape` before clicking another item.
- `public/contests.json` is git-ignored. In a fresh clone or worktree the home
  screen says "Agenda indisponível agora." until `npm run contests:fetch` runs.
  The contests, and so the layout of that column, change with each fetch.
- A viewport screenshot hides what is below the fold or behind the status bar.
  To check that something fits, compare its `getBoundingClientRect()` with `eval`.
- The driver reads all of stdin before starting Vite, because the Vite server
  exits the process (code 0, nothing run) when stdin ends. So it is not a REPL:
  pipe the whole script.
- While a batch (`tmux ls` shows `popis-batch`) is using the checkout, run this
  from a separate `git worktree`.
