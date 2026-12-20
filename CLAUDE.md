# Star Colony — notes for Claude

Star Colony is a pixel-art space colony builder by **DN Labs** (Boss, GitHub Taviroz246). It runs offline in the browser as an installable PWA, live at https://taviroz246.github.io/Star-Colony/. Players are Boss, his wife (iPad) and friends (phone and PC). The game is free.

Boss usually writes in Indonesian or casual English; reply in his language.

## Where the plans live
- The full feedback history and the **4.0 plan** (written as 3.5) are in the claude.ai Project "Game dDevelopment", doc `claude/star-colony-feedback.md`. Read it before planning or building anything; update it when decisions change.
- A copy of that plan is in this repo at `docs/3.5-plan.md` (the Project copy is the master; update both).
- Local studio folder on Boss's PC: `O:\Star-Colony\` (outside OneDrive) with `game\` (this repo), `tools\` (e.g. pixelcore) and `references\` (logo, icon art, Gemini mockups, screenshots).

## Working from a cloud workspace
Small fixes without Boss's PC (branch per fix, the small test set, preview copy, publishing a patch, bug reports): follow `docs/remote-workflow.md`.

## Files
- `index.html`, `style.css`
- `js/data.js` icons, planets, buildings, tile size (`TS` = 32, `U` = TS/16)
- `js/art.js` all map art drawn by hand in code at 32 px tiles: building sprites (each type has an accent colour in `ACC`), terrain, decorations, vents, crystal deposits, colonists, rovers, drones, rockets
- `js/engine.js` save system, camera, map drawing, simulation, events, goals
- `js/ui.js` panels, input, game loop, startup
- `js/v31.js` 3.1 features (Layout mode, Track, Upgrade all, info cards, Star Ranks, Megaprojects, export/import)
- `js/v35.js` 3.5 mining and automation: deposits, Extractors, Storage, beams (Relay, Splitter, feeding), idle warnings, just-in-time tutorials + Guides, the 3.1 archive
- `js/auto.js` automation rewards, offers/contracts, the away report; `js/problems.js` problem badges and fixes; `js/feel.js` stage requirements, the docked building card, Trade Hub notifications, celebrations and Share
- `js/craft.js` Stage 3 crafting: Refinery (crystal → material), Fabricator (parts), part costs
- `js/disaster.js` Stage 3 disasters: warnings and red zones, damage and ruins, repair/rebuild, Shield Generator
- `js/difficulty.js` Stage 3 difficulty: upkeep, Warehouse caps and their badges (rising cost `costOf` and `needMul` are in engine.js)
- `js/worlds.js` Stage 4: Ceres (planet 6) and Venus (planet 7, Platforms, corrosion), Orbital Relays between worlds
- `js/links.js` Stage 4: cross-planet effects (bonuses only, by Orbital Relay) and neighbour bonuses (multipliers g._xm, g._adj)
- `js/districts.js` Stage 4: districts (2x2 of one kind, founded by tap; saved as g.dst)
- `js/visitors.js` Stage 5: visitors, timed requests (timers run only in tick, not offline), reputation, specialists, boosts
- `js/minigames.js` Stage 5: mini-game frame (offer, overlay, countdown, results, rewards) and the games (GAMES / GAMEFN)
- `js/dev.js` dev-only jump saves (Menu → Dev on localhost or ?dev=1, never on github.io); they write only the preview save `starcolony35p_save`; the Test Lab (Menu → Dev → Test Lab) opens ready-made scenarios in its own save (`?lab=1` → `sclab_*` keys). Every new feature or balance change gets a Test Lab scenario
- `js/splash.js` DN Labs splash on a cold start (not in the Test Lab); logo in `assets/dnlabs.webp`
- `js/intro.js` opening scene, tap-to-begin, intro music
- `js/status.js` maintenance / update notices read from `status.json`
- `feedback.html` player feedback form (answers go out via WhatsApp)
- `sw.js` offline cache, `manifest.json`, icons, `logo.png`
- `style.css` ends with the 3.5 console theme; its pixel frames (`--f-*`) are made by `dev/ui-frames.cjs` (not loaded by the game)

## Rules
1. **Saves.** localStorage key `starcolony_save` (+ `starcolony_save_backup`). Versioned with `SAVE_V` and a `MIGRATE` table in `js/engine.js`. Never wipe a save on a load error. 4.0 (planned as 3.5) is a fresh start (Boss's decision): archive the old save, don't delete it. 4.0.x patches carry saves over.
2. **Phone and PC.** Every feature must work on phone and in the PC layout (≥1000 px wide, landscape). Test at 390×844, 1366×768, 1920×1080, 1280×600, and tap accuracy with a canvas taller than the window (iPhone toolbar case). Map taps must go through `toCv()`.
3. **Releasing.** While working, set `"maintenance": true` in `status.json` (players see a notice). To release: bump `VERSION` in `sw.js` and list every new file in its `FILES`, set `window.GAME_VERSION` in `index.html`, then set `status.json` to `{"maintenance": false, "version": "<new>"}`. Open games show "Update now" within a minute.
4. **Ask before pushing** anything that changes the live game.
5. Tests are in `dev/tests/`. During work run only the related suites (`bash dev/tests/run-all.sh s24wrap s25lab`); the full suite (`bash dev/tests/run-all.sh`, `JOBS=3` for parallel) only before a merge or release, and tell Boss when (see the Progress section of docs/3.5-plan.md). Test with Playwright (headless Chromium) before every release: no page errors, features work, screenshots look right. Test hooks: `window.__SC` and `window.__intro`. The pre-release set for a patch is `bash dev/tests/run-small.sh`.

## Run locally
`python -m http.server 8765` (or `npx serve`) in this folder, then open http://localhost:8765/. Opening `index.html` directly from disk won't register the service worker.
