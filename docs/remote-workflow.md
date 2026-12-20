# Small fixes from a cloud workspace

For patch work done from a claude.ai chat (Linux, no access to Boss's PC). `CLAUDE.md` still applies.
The `O:\Star-Colony\` folders and the claude.ai Project doc may not be reachable; `docs/3.5-plan.md` is the copy in the repo.

## 1. Set up (once per workspace)

- The repo, with **full history** (not a shallow clone): `oldsaves` needs the old commits `c221d92` (3.1) and `0a598cb` (3.5 stage 6).
- **Node 20 or newer.**
- Test library: `cd dev/tests && npm ci` (run-small.sh does this if it is missing).
- A headless Chromium: `cd dev/tests && npx playwright-core install --with-deps chromium`
  (`--with-deps` installs system libraries and needs root). If that download is blocked, install any Chromium or Chrome
  another way and point to it: `export CHROME_PATH=/usr/bin/chromium`.
- Push access to GitHub `Taviroz246/Star-Colony`.

Status, 21 Dec 2026: the small set passes on Windows with both Google Chrome and Playwright's Chromium.
It has **not** been run on Linux yet. If a check fails only there, report it to Boss before changing a test.

## 2. Fix

- One branch per fix: `git switch main && git pull && git switch -c fix/<short-name>`.
- **Never commit to main directly.** main is the live game (GitHub Pages): a push there is a release.
  The only commits made on main are the merge and the `status.json` step of a release Boss has approved.
- Phone and PC both, saves are never wiped (`CLAUDE.md` rules 1 and 2). Reply in Boss's language.

## 3. Test

    bash dev/tests/run-small.sh

Runs `s26fresh`, `s25lab`, `oldsaves`, `guard`; logs and screenshots in `dev/tests/out/`.
Add the suite for the area you changed: `bash dev/tests/run-all.sh s21explore` (these print FAIL lines; read them).

**Boss's testing rule:** he playtests features himself. Do **not** run the full suite unless he asks.
Since the splash screen (4.0.1), suites outside the small set that load the page themselves may need to wait for
`#splash` to disappear; `s7dev` also fails on a known bug in the Dev menu's "mid-disaster" jump (`js/dev.js`, `sec`
is not defined).

## 4. Playtest before release

    node dev/build-preview.cjs        # writes preview/ (git-ignored)

Upload the `preview/` folder to any static host; any sub-path works. It has its own save keys and offline cache.

**Do not upload a plain copy of the repo to `taviroz246.github.io` (any path) for testing.** Browser storage belongs to
the whole address, so a plain copy loads and overwrites the real save, and its service worker can delete the live game's
offline cache. The preview build avoids both. (On a different host a plain copy is safe, but starts with no save.)

- The Dev menu and Test Lab need `?dev=1`, and never appear on `github.io`.
- Offline mode and Install need https (or localhost).
- Publishing the preview on the live site means committing `preview/` to main (`git add -f preview`), which puts it on
  `https://taviroz246.github.io/Star-Colony/preview/`. Ask Boss first, and remove it after the release.

## 5. Publish a patch

Only after Boss has playtested and said go.

1. On the fix branch, set the new version (example 4.0.2) in **all** of:
   - `sw.js`: `const VERSION='star-colony-v4.0.2'` (and list any new file in `FILES`)
   - `index.html`: `window.GAME_VERSION='4.0.2'`
   - `index.html`: the start screen line `<p class="ver">Version 4.0.2</p>`
2. `bash dev/tests/run-small.sh`, commit.
3. `git switch main && git pull && git merge --no-ff fix/<short-name>`, run the small set again.
   **If anything fails, stop and report.**
4. `git push origin main`.
5. Wait until the new worker is live (usually a few minutes):
   `curl -s "https://taviroz246.github.io/Star-Colony/sw.js?t=$(date +%s)" | grep VERSION`
6. Only then set `status.json` to `{"maintenance": false, "version": "4.0.2", "message": ""}`, commit, push.
   Open games show "Update now" within a minute.
7. Check live: the start screen says 4.0.2, a game starts, no errors, `status.json` shows the new version.
   If the workspace cannot reach `github.io`, say so and ask Boss to check on his phone.
8. Delete the fix branch.

`CLAUDE.md` rule 3 also describes a maintenance notice (`"maintenance": true`) while working. It needs its own push to
main, so ask Boss; 4.0.1 was released without it.

## 6. Bug reports from players

There is no inbox, server or log. `feedback.html` (`https://taviroz246.github.io/Star-Colony/feedback.html`) builds a
text from the player's answers and opens WhatsApp (`wa.me/?text=`) with **no fixed number**: the player picks who to send
it to. The game itself does not link to that page. So reports reach Boss as WhatsApp messages (or in person), and Boss
pastes them into the chat.
