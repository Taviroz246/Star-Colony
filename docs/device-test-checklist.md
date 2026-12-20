# Star Colony 4.0 — device test checklist (Boss)

Tick as you go; write what is wrong next to the item (device, what you tapped, a screenshot if you can).

## How to open the game on each device
- **Same Wi-Fi as the PC:** run `python -m http.server 8765` (or `npx serve`) in `O:\Star-Colony\game`, find the PC's address (`ipconfig`, IPv4), and open `http://<PC-IP>:8765/` on the device. Windows Firewall may ask: allow private networks.
- Scenarios (Test Lab) need `http://<PC-IP>:8765/?lab=1&dev=1` (Menu → Dev → Test Lab). The lab has its own save and never touches the real one.
- **Install as app (PWA) does not work over plain `http://` on a phone** (it needs https). Test installing on the live site after the release (see `docs/release-4.0-checklist.md`), or on the PC at `localhost`.
- Use a fresh browser tab or a private window for "fresh start" so old saves do not mix in. For a 3.1 colony on the device, leave it in place: the first 4.0 open archives it (Menu → 3.1 archive).

## Devices
iPad (your wife's) · Android phone · iPhone (include the **toolbar case**: Safari with the address bar showing, then scroll so it collapses, and again with the bottom bar) · PC (Chrome, window maximised, then narrow/short).

## For each device (tick per device: iPad / Android / iPhone / PC)
1. **Fresh start**
   - [ ] Tap to begin → welcome card → "Welcome, Commander" → first guide "Your first Extractor" shows; no Dev/Test Lab things on screen unless you opened `?lab=1&dev=1`.
2. **Tap, drag, zoom**
   - [ ] A tap on a tile selects/builds exactly that tile (also with the iPhone toolbar showing, and after the toolbar collapses).
   - [ ] One-finger drag moves the map; pinch (phone/iPad) or wheel (PC) zooms; the map doesn't jump when a panel opens or closes.
   - [ ] Opening a window by tapping a building does not press a button in it (the tap-through guard).
3. **Panels at phone size**
   - [ ] Build bar, Goals, Menu, building windows, the welcome card: nothing cut off, buttons reachable, text readable, Close works.
   - [ ] Landscape and portrait (phone/iPad): nothing breaks when you rotate.
4. **Explore walking**
   - [ ] Explore button: the astronaut walks where you tap, fog (mist) clears around it, finds a deposit or wreck; Esc / Leave returns to building.
5. **Beams**
   - [ ] Extractor → Storage beam; Relay Tower and Splitter; a Merger; crystals visibly travel; beams can be removed.
6. **The 4 mini-games** (Safe Landing, Meteor Defense, Crystal Rain, Power Grid)
   - [ ] Each starts, is playable with touch (phone) or mouse (PC), shows the countdown and results, and pays the reward. Easy way: Test Lab → mini-game scenarios.
7. **Disasters and the meteor animation**
   - [ ] A warning and the red zone appear, meteors fall with the animation (no stutter), damaged buildings show the wrench badge, Repair works; a Shield Generator protects.
8. **Offline report**
   - [ ] Close the game for a few minutes (or use the Test Lab "away" scenario), open it again: the "while you were away" report shows sensible numbers.
9. **fps on a full 40×40 map**
   - [ ] Test Lab → a scenario with a large colony (Chapter 5 / Gate): pan, zoom, speed 3×. It feels smooth; note the device if it stutters. On PC you can also press F12 → Performance.
10. **Save / reload**
   - [ ] Build something, reload the page: it is still there. Close the browser fully and reopen: still there. Menu → Export save works, Import takes it back.
11. **Install as app (PWA)** — on the live site after release (or PC `localhost`)
   - [ ] Android: Chrome menu → Install app. iPad/iPhone: Share → Add to Home Screen. PC: Chrome install icon.
   - [ ] Opens full screen with the right icon and name; works with Wi-Fi off; the colony is the same as in the browser (iOS keeps the app's storage separate from Safari: it starts fresh, that's expected).

## Quick sweep on PC only
- [ ] 1366×768, 1920×1080, and a short window (1280×600): the PC layout shows, nothing overflows, keyboard shortcuts work (E for Explore, Esc leaves).
- [ ] `localhost:8765/?lab=1&dev=1`: Test Lab → Balance → Fresh start, play, and press **Copy pace** in the lab bar to copy the pacing log (stage-ups, chapter starts, goals, in minutes of real play).

## Send back
Device, browser/version, which item, what happened, screenshot. Items marked wrong become fixes on `v3.5-stage7` (branch name kept) before the release.
