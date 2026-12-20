# Small fixes from a cloud workspace

For patch work done from a claude.ai chat (Linux, no access to Boss's PC). `CLAUDE.md` still applies.
The `O:\Star-Colony\` folders and the claude.ai Project doc may not be reachable; `docs/3.5-plan.md` is the copy in the repo.

## 1. Set up (once per workspace)

- The repo, with **full history** (not a shallow clone): `oldsaves` needs the old commits `c221d92` (3.1) and `0a598cb` (3.5 stage 6).
- **Node 20 or newer.**
- Test library: `cd dev/tests && npm install` (run-small.sh does this if it is missing).
- A headless Chromium: `cd dev/tests && npx playwright-core install --with-deps chromium`
  (`--with-deps` installs system libraries and needs root). If that download is blocked, install any Chromium or Chrome
  another way and point to it: `export CHROME_PATH=/usr/bin/chromium`.
- Push access to GitHub `Taviroz246/Star-Colony`.

Status, 21 Dec 2026: the small set passes on Windows (Google Chrome and Playwright's Chromium) and on Linux
(GitHub Actions, Ubuntu, Node 20, Playwright Chromium: s26fresh 13, s25lab 129, oldsaves 14, guard 2). If a check fails
only on Linux, report it to Boss before changing a test.
