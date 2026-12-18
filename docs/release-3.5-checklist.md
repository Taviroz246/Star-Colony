# Star Colony 3.5 — release checklist

Status: **prepared on branch `v3.5-stage7`, not released.** Nothing below has been run against `main`, the live site or the live `status.json`.
Needs Boss's OK before step 3 (CLAUDE.md rule 4: ask before pushing anything that changes the live game).

## What is already staged on the branch
- `sw.js`: `VERSION='star-colony-v3.5.0'`; `FILES` lists every `js/` file and asset (checked by `s26fresh`).
- `index.html`: `window.GAME_VERSION='3.5.0'`, start screen says "Version 3.5".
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
6. Set `status.json` to maintenance **only if** the deploy will take a while: `{"maintenance": true, "version": "3.1.2", "message": "Star Colony 3.5 is on its way. Your colony is saved."}` (optional; the push is small, a minute or two).

## 2. Merge to main (Boss approves each push)
```
git checkout main && git pull
git merge --no-ff v3.5-stage7 -m "Star Colony 3.5"
```
Then check: `git diff origin/main --stat` looks like the 3.5 work, `status.json` unchanged, `sw.js` says `star-colony-v3.5.0`.
```
bash dev/tests/run-all.sh s26fresh s25lab guard     # quick sanity on the merged tree
git push origin main
```
GitHub Pages builds in about 1–2 minutes. Open https://taviroz246.github.io/Star-Colony/ in a private window and check the start screen says **Version 3.5** (hard refresh if it still shows 3.1).
Do **not** flip `status.json` until the live site serves 3.5.

## 3. status.json (after the live site shows 3.5)
Draft (not applied):
```
{"maintenance": false, "version": "3.5.0", "message": ""}
```
Commit `status.json: 3.5.0` on main and push. Games already open on 3.1.2 show "Update now" within a minute (they save first, then reload). Reload order matters: pushing this before the files are live would send players to the old files.
What players see: the first 3.5 open copies the 3.1 colony to `starcolony_save_31` (archive, never deleted) and starts a fresh colony; Menu → 3.1 archive exports the old one. Tell the players this before or with the update (WhatsApp).

## Rollback plan
The 3.1 code reads `SAVE_V=1`; 3.5 saves are format 3, so **3.1 code cannot read a 3.5 save**. A plain revert strands anyone who has already played 3.5. Order of preference:
1. **Fix forward** for anything small: a 3.5.1 patch (bump `VERSION` and `GAME_VERSION` and `status.json` version), with `"maintenance": true` and a message while it deploys. Players keep their saves.
2. **Pause**: set `status.json` to `{"maintenance": true, "version": "3.5.0", "message": "..."}` so players see the notice while a fix is made. The game still runs; the notice only informs.
3. **Revert** only if 3.5 is broken for everyone and very few have played it (first hours): `git revert -m 1 <merge commit>`, bump `sw.js` `VERSION` to a **new** name (for example `star-colony-v3.1.2-r1`, otherwise caches for 3.1.2 may be reused), keep `status.json` at maintenance true until the revert is live. Players who opened 3.5 have a 3.5 save under `starcolony_save` that 3.1 can't use: their 3.1 colony is still in `starcolony_save_31`. Recovery (Boss's own device, browser console): `localStorage.setItem('starcolony_save', localStorage.getItem('starcolony_save_31'))`, then reload. Tell the other players to export their save first (Menu → Export save) if they care about it.
4. Before the release, Boss can keep a safety copy: Menu → Export save on his own device (3.1 colony) and a git tag on the pre-release main: `git tag v3.1.2-live origin/main` (local tag is enough; push it only if Boss wants it).

## Post-release smoke test (live site, private window, then the installed app)
- [ ] Start screen says Version 3.5; no maintenance notice; no console errors.
- [ ] Tap to begin → "Welcome to Star Colony 3.5!" card → "Welcome, Commander" → first guide "Your first Extractor" appears.
- [ ] Build an Extractor on a deposit, a Storage near it, a beam; crystals flow; a goal completes.
- [ ] Reload: the colony is still there (save works). Menu → Guides lists the guides; Menu → Chapters shows chapter 1.
- [ ] On a browser that had 3.1: the 3.1 colony is in Menu → 3.1 archive and the game is a new colony; Export works.
- [ ] Offline: turn Wi-Fi off, reload; the game still opens (service worker cache `star-colony-v3.5.0`).
- [ ] An already-open 3.1.2 tab shows "Update now" within a minute and, after tapping, runs 3.5.
- [ ] Dev menu does not show on github.io (Menu has no Dev; `?lab=1` and `?dev=1` do nothing).
- [ ] Share / Export buttons work; feedback.html opens.
- [ ] Install as app (PWA) on Android (Chrome menu → Install) and iPad/iPhone (Share → Add to Home Screen): opens full screen, icon and name are right, runs offline.
