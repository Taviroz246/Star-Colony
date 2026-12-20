# Star Colony 4.0 — release checklist

Status: **prepared on branch `v3.5-stage7`, not released.** Nothing below has been run against `main`, the live site or the live `status.json`.
Needs Boss's OK before any go-live step (CLAUDE.md rule 4: ask before pushing anything that changes the live game).

## What is already staged on the branch
- `sw.js`: `VERSION='star-colony-v4.0.0'`; `FILES` lists every `js/` file and asset (checked by `s26fresh`).
- `index.html`: `window.GAME_VERSION='4.0.0'`, start screen says "Version 4.0".
- What's new (`js/v31.js`, `whatsNew`): chapters, exploring, disasters, visitors and mini-games, fresh start, 3.1 archive.
- `status.json` is **not** changed (still `{"maintenance": false, "version": "3.1.2", "message": ""}`).

## The 3.1.3 click-guard: keep one copy
- The tap-through fix (ignore clicks in a new window for 450 ms, `js/engine.js` near `modalAt`) is commit `55921bb`, made on `v3.5-stage1-visuals`; every later 3.5 branch contains it, so `v3.5-stage7` already has it.
- `main` (and `origin/main`) has **no** 3.1.3 commit: `git log main --oneline | grep 3.1.3` finds nothing. Live is 3.1.2. 3.1.3 was never shipped as a version.
- So merging `v3.5-stage7` brings exactly one copy and there is no 3.1.3 to cherry-pick. If Boss has a separate never-pushed 3.1.3 somewhere else (another folder, an unpushed local branch), **don't merge that one**; `55921bb` is the one that stays. Then confirm after the merge: `grep -n "modalAt<450\|modalAt)<450" js/engine.js` shows one line.
- Test: `bash dev/tests/run-all.sh guard`.
- A dry-run merge (`git merge-tree --write-tree main v3.5-stage7`, 18 Dec 2026) is clean: no conflicts. `main` is only 3 docs commits ahead (CLAUDE.md, docs/3.5-plan.md, feedback form notes). Repeated 20 Dec 2026 with the 4.0 commits: still clean.

## Go-live steps (only after Boss says "go")
1. Optional heads-up, before the merge. Commit on main and push:
   `{"maintenance": true, "version": "3.1.2", "message": "Star Colony 4.0 is coming tonight. It is a new game with a new colony. Your 3.1 colony is kept (Menu → 3.1 archive)."}`
   Worth doing: the 3.1.2 "Update now" popup (old code, can't be changed) says the colony "comes with you".
2. Merge and push:
```
git checkout main && git pull
git merge --no-ff v3.5-stage7 -m "Star Colony 4.0"      # if step 1 changed status.json, it stays as it is
bash dev/tests/run-all.sh s26fresh s25lab guard
git push origin main
```
3. Wait 1-2 minutes. Check the live site serves 4.0: https://taviroz246.github.io/Star-Colony/sw.js says `star-colony-v4.0.0`, and a private window shows "Version 4.0". Do not go on until it does.
4. Flip status.json on main, commit `status.json: 4.0.0`, push:
   `{"maintenance": false, "version": "4.0.0", "message": ""}`
   Open 3.1.2 games show "Update now" within a minute.
5. Run the smoke test below on your phone, then tell the players (WhatsApp).

## Smoke test on Boss's phone, right after (about 5 minutes)
- [ ] Before opening: if this phone has a 3.1 colony you care about, that is fine; it is archived, not deleted.
- [ ] Open the game (tap "Update now" if shown, or close and reopen). Start screen says **Version 4.0**.
- [ ] Tap to begin: a 3-screen intro (with one line about your 3.1 colony if this phone had one), then straight to the guide "Your first Extractor".
- [ ] Menu → 3.1 archive shows the old colony; Copy code works.
- [ ] Build an Extractor on a deposit, a Storage, a beam: crystals arrive.
- [ ] The bottom button says **Expand** with its price. Tap Explore, then Explore again: it still says Expand (not Max).
- [ ] Close the game fully and reopen: the colony is still there.
- [ ] Wi-Fi/data off, reopen: the game still opens.
- [ ] Menu has no Dev entry.

The longer device checks are in `docs/device-test-checklist.md`.

## If something is wrong after release: fix forward
No rollback to 3.1 (Boss, 20 Dec 2026). 3.1 code cannot read a 4.0 save.
1. Set `status.json` to `{"maintenance": true, "version": "4.0.0", "message": "..."}` and push, so players see a notice.
2. Fix, then release 4.0.1: bump `VERSION` in `sw.js`, `GAME_VERSION` in `index.html`, and `status.json` (`4.0.1`, maintenance false) after the live site serves it. Players keep their saves.
3. 3.1 colonies stay in `starcolony_save_31` (Menu → 3.1 archive), never deleted.
