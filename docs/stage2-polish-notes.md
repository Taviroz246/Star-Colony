# Stage 2 polish (written by Claude in chat, 15 Dec 2026)

Made in a claude.ai chat while Boss was away, on top of branch `v3.5-stage2` (9c56b13). **Nothing is committed or pushed.**
Claude Code: review with `git status` / `git diff`, then commit on `v3.5-stage2`. Ask Boss before pushing.

## Changes
1. **Lunar Quartz is a full card** in the resource bar (`renderRes` wrapper at the end of `js/v35.js`).
   - It shows the amount and the inflow to Luna's Storages (`+x/s`). It says "Storage full" or "No Storage" in red when relevant.
   - The small `#uniq` chip for `lq` is removed.
   - Phone layout: `#res.r9` is a 5-column grid (9 cards in 2 rows). PC layout is unchanged (one column).
2. **Selling crystals at the Trade Hub** (`market`).
   - Prices are in `SELL` in v35.js: lq 3, rm 6, ice 6, mag 9, he 9, bio 12 credits each.
   - The Trade Hub window has a "Sell crystals" section with 10 / 50 / All buttons (`sellCrystal`).
   - Beams can end at a Trade Hub: it accepts everything and auto-sells it. `canTake`, `roomOf` and `put(g,a,pi)` were changed for this, and the window shows the credits/s.
   - The Trade Hub description, and the Lunar Quartz info page (v31 `resInfo`), now mention selling.
3. **Automation you can see.**
   - Each beam tracks its flow per second (`b._fl`, smoothed per pulse).
   - Live beams carry 1–6 travelling crystal particles in the planet's crystal colour (more particles = more flow). These replace the single pulse spark.
   - A small `+x/s` label sits at each beam's apex; labels push up so they never overlap.
   - The beam window also shows "carrying x/s".
   - Particle time pauses with the game.
4. **Version.** The start screen says "Version 3.5 Preview", and `GAME_VERSION` is `3.5.0`.
5. **Leftover tooltip behind the guide's dim layer.**
   - It was a fading toast (the build-button description).
   - Toasts are now cleared on every guide step.
   - The build-button description toast is skipped while a guide is running.
   - New toasts during a guide (e.g. "Out of range") show above the dim layer (`body.tutOn #toast`).

## Preview at /preview/ (built, not deployed)
- Run `node dev/build-preview.cjs` to rebuild `preview/` from the root files.
- The preview uses its own save keys: `starcolony35p_save`, `_backup`, `_31` and `_broken_`. The script throws an error if any live key is left.
- It has its own `status.json` and its own service worker. The cache is named `star-colony-preview-<ver>`, and the SW only deletes its own old caches.
- Deploy plan (needs Boss's OK):
  - Put `preview/` on **main** next to the untouched 3.1.2 root.
  - URL: https://taviroz246.github.io/Star-Colony/preview/
- Known gap: the live root `sw.js` (3.1.2) deletes every cache except its own when it updates. That would only wipe the preview's offline cache, and it refills online. Fix this at the next live release: make the root SW skip `/preview/` and only delete `star-colony-v*` caches.

## Tests (Playwright, headless Chromium)
- Viewports: 390×844, 1366×768, 1920×1080 and 1280×600.
  - No page errors.
  - Flow was measured on a test colony: Extractor → Storage and → Research Lab, Storage → Trade Hub, giving 0.23/s, 0.23/s and ~1.9/s.
  - Selling 10 Quartz gave +30 credits.
- Guide check:
  - No toasts while a guide is on.
  - The selection toast was suppressed.
- Save-isolation check (live 3.1.2 at /Star-Colony/ plus the preview at /Star-Colony/preview/ on one origin):
  - The preview only wrote `starcolony35p_*` keys.
  - No `starcolony_save_31` archive was created.
  - The live save still loaded with its own credits.
  - Two SW scopes were registered.
- Not re-run: the older Stage 2 suites (26 rules checks, 19 UI tap checks). Please re-run them.
