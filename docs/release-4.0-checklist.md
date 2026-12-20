# Star Colony 4.0 — release checklist

Status: **prepared on branch `v3.5-stage7`, not released.** Nothing below has been run against `main`, the live site or the live `status.json`.
Needs Boss's OK before step 3 (CLAUDE.md rule 4: ask before pushing anything that changes the live game).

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
- A dry-run merge (`git merge-tree --write-tree main v3.5-stage7`, 18 Dec 2026) is clean: no conflicts. `main` is only 3 docs commits ahead (CLAUDE.md, docs/3.5-plan.md, feedback form notes).

## 1. Before the merge (on the branch)
1. Boss's fresh-start pacing test done (Test Lab → Balance → Fresh start, then "Copy pace" and paste the text back); any balance change decided.
2. Full test suite once, after Sunday's usage reset: `JOBS=3 bash dev/tests/run-all.sh` — expect all `ok`. Balance bot only if balance changed: `node dev/tests/balance.mjs ../.. out/balance active casual --hours 15`.
3. Device checklist (`docs/device-test-checklist.md`) ticked on iPad, Android phone, iPhone and PC.
4. Rebuild the local preview if wanted: `node dev/build-preview.cjs` (never deployed).
5. Update `docs/3.5-plan.md` (and the Project copy `claude/star-colony-feedback.md`): Stage 7 done, release date.
6. Set `status.json` to maintenance **only if** the deploy will take a while: `{"maintenance": true, "version": "3.1.2", "message": "Star Colony 4.0 is on its way. Your colony is saved."}` (optional; the push is small, a minute or two).

## 2. Merge to main (Boss approves each push)
```
git checkout main && git pull
git merge --no-ff v3.5-stage7 -m "Star Colony 4.0"
```
Then check: `git diff origin/main --stat` looks like the 4.0 work, `status.json` unchanged, `sw.js` says `star-colony-v4.0.0`.
```
bash dev/tests/run-all.sh s26fresh s25lab guard     # quick sanity on the merged tree
git push origin main
```
GitHub Pages builds in about 1–2 minutes. Open https://taviroz246.github.io/Star-Colony/ in a private window and check the start screen says **Version 4.0** (hard refresh if it still shows 3.1).
Do **not** flip `status.json` until the live site serves 4.0.

## 3. status.json (after the live site shows 3.5)
Draft (not applied):
```
{"maintenance": false, "version": "4.0.0", "message": ""}
```
Commit `status.json: 4.0.0` on main and push. Games already open on 3.1.2 show "Update now" within a minute (they save first, then reload). Reload order matters: pushing this before the files are live would send players to the old files.
What players see: the first 4.0 open copies the 3.1 colony to `starcolony_save_31` (archive, never deleted) and starts a fresh colony; Menu → 3.1 archive exports the old one. Tell the players this before or with the update (WhatsApp).

## If something is wrong after release: fix forward
No rollback to 3.1 (Boss, 20 Dec 2026). 3.1 code cannot read a 4.0 save.
1. Set `status.json` to `{"maintenance": true, "version": "4.0.0", "message": "..."}` and push, so players see a notice.
2. Fix, then release 4.0.1: bump `VERSION` in `sw.js`, `GAME_VERSION` in `index.html`, and `status.json` (`4.0.1`, maintenance false) after the live site serves it. Players keep their saves.
3. 3.1 colonies stay in `starcolony_save_31` (Menu → 3.1 archive), never deleted.

## Post-release smoke test (live site, private window, then the installed app)
- [ ] Start screen says Version 4.0; no maintenance notice; no console errors.
- [ ] Tap to begin → "Welcome to Star Colony 4.0!" card → "Welcome, Commander" → first guide "Your first Extractor" appears.
- [ ] Build an Extractor on a deposit, a Storage near it, a beam; crystals flow; a goal completes.
- [ ] Reload: the colony is still there (save works). Menu → Guides lists the guides; Menu → Chapters shows chapter 1.
- [ ] On a browser that had 3.1: the 3.1 colony is in Menu → 3.1 archive and the game is a new colony; Export works.
- [ ] Offline: turn Wi-Fi off, reload; the game still opens (service worker cache `star-colony-v4.0.0`).
- [ ] An already-open 3.1.2 tab shows "Update now" within a minute and, after tapping, runs 4.0.
- [ ] Dev menu does not show on github.io (Menu has no Dev; `?lab=1` and `?dev=1` do nothing).
- [ ] Share / Export buttons work; feedback.html opens.
- [ ] Install as app (PWA) on Android (Chrome menu → Install) and iPad/iPhone (Share → Add to Home Screen): opens full screen, icon and name are right, runs offline.
