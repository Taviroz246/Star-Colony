# Star Colony 3.1

A pixel-art space colony builder across six planets: Luna, Mars, Europa, Io, Titan and Gaia.

**Play:** https://taviroz246.github.io/Star-Colony/

## Play offline
1. Open the link once while online.
2. Install it:
   - **iPhone / iPad:** in Safari, tap Share, then **Add to Home Screen**.
   - **Android:** in Chrome, tap the menu, then **Install app** (or Add to Home screen).
   - **PC / Mac:** in Chrome or Edge, click the install icon in the address bar.
3. Open it from the new app icon. It works without internet.

## Controls
- Drag to move the map, pinch or use + and − to zoom, recenter with the target button.
- Tap a building card, then an empty tile, to build. Tap a building to upgrade, move or demolish it.
- On PC: drag with the mouse, scroll to zoom, click to build.

Progress saves automatically on each device and browser.

## Files (3.1)
- `index.html`: the page
- `style.css`: all styling, including the PC layout
- `js/data.js`: icons, planets, buildings and pixel sprites
- `js/engine.js`: save system, camera, map drawing and the simulation
- `js/ui.js`: panels, buttons and input
- `js/v31.js`: 3.1 features (Layout mode, Track, Upgrade all, info cards, Star Ranks, Megaprojects, export/import)
- `js/intro.js`: the opening scene with tap-to-begin and intro music
- `logo.png`: the Star Colony logo
- `js/status.js`: maintenance / update notices from `status.json`
- `sw.js`: offline support. Bump `VERSION` and list any new file on every release.

Saves carry over between updates from 3.1 on (versioned save with migrations in `js/engine.js`).
Turn `"maintenance": true` in `status.json` on while working on an update to show players a notice.
