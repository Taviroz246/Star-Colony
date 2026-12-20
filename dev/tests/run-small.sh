#!/usr/bin/env bash
# The pre-release test set, one command, Linux or Git Bash:  bash dev/tests/run-small.sh
#   s26fresh (a real New game), s25lab (Test Lab), oldsaves (3.1 and mid-3.5 saves), guard (tap-through)
# Needs Node 20+ and a Chromium (docs/remote-workflow.md). Logs and screenshots: dev/tests/out/
cd "$(dirname "$0")" || exit 1; G="$(cd ../.. && pwd)"; OUT="$PWD/out"; mkdir -p "$OUT"
node -e 'process.exit(+process.versions.node.split(".")[0] >= 20 ? 0 : 1)' || { echo "Node 20 or newer is needed"; exit 1; }
[ -d node_modules/playwright-core ] || npm install || exit 1
node --input-type=module -e "import { browser } from './s2lib.mjs'; await (await browser()).close()" ||
  { echo "No browser. Run: (cd dev/tests && npx playwright-core install --with-deps chromium)   or set CHROME_PATH"; exit 1; }
# oldsaves makes its saves with the old game code: 3.1 (c221d92) and 3.5 stage 6 (0a598cb), both in main's history
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
for c in c221d92 0a598cb; do
  git -C "$G" cat-file -e "$c^{commit}" 2>/dev/null || git -C "$G" fetch --unshallow origin
  mkdir -p "$TMP/$c"; git -C "$G" archive "$c" | tar -x -C "$TMP/$c" || { echo "cannot read old commit $c (needs the full git history)"; exit 1; }
done
bad=0
run(){ local t=$1; shift; mkdir -p "$OUT/$t"
  if node "$t.mjs" "$@" > "$OUT/$t.log" 2>&1; then echo "ok    $t  $(grep -cE ' ok ' "$OUT/$t.log") checks"
  else bad=1; echo "FAIL  $t  (see dev/tests/out/$t.log)"; grep -E "FAIL|Error" "$OUT/$t.log" | head -8 | sed 's/^/      /'; fi; }
run s26fresh "$G" "$OUT/s26fresh"
run s25lab "$G" "$OUT/s25lab"
run oldsaves "$G" "$OUT/oldsaves" "$TMP/c221d92" "$TMP/0a598cb"
run guard "$G"
exit $bad
